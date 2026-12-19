// Runs one Python program from the program checker in a sandbox, and reports what happened. No model is involved.
//   runProgram(code, { cpuSec = 20, memMB = 1024, outBytes = 65536, wallSec = 30 }) -> Promise<result>
//   programFrom(reply) -> the last ```python (or ```) code block in a reply, or null
// The program runs as `<python> -I -B lib/sandbox_run.py <tmp>/prog.py` under `sandbox-exec -f <profile>`:
//   - a fresh temp folder per run, removed afterwards; the program is the only file in it;
//   - an EMPTY environment apart from PATH=/usr/bin:/bin (no key, no other variable);
//   - lib/sandbox.sb: no network, no writes outside the temp folder, no reads under the home folder, no fork, no exec;
//   - a CPU-time limit (RLIMIT_CPU, 20 s), a file-size limit (10 MB), a memory limit of 1,024 MB (macOS refuses
//     RLIMIT_AS, so the peak resident size reported by /usr/bin/time -l decides it, and a poll every 100 ms kills
//     runaway growth early), an output cap (64 KB of stdout), and a wall-clock limit (30 s, for a program that sleeps).
// result: { status: "ok" | "no program" | "crash" | "timeout" | "memory" | "output too large", exit_code, signal,
//           stdout, stderr (first 4 KB), ms, python, python_version, profile_sha256, launcher_sha256 }
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawn, execFileSync } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const PROFILE_TEMPLATE = fs.readFileSync(path.join(HERE, "sandbox.sb"), "utf8");
const LAUNCHER = fs.realpathSync(path.join(HERE, "sandbox_run.py"));
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
// A fixed interpreter outside the home folder: the real path of the python3 on PATH, resolved once.
// On a macOS framework build (Homebrew, python.org) bin/python3.x is a stub that spawns Resources/Python.app's binary,
// which the profile's no-exec rule would block, so the real interpreter is run directly.
const PY_STUB = fs.realpathSync(execFileSync("python3", ["-I", "-c", "import sys; print(sys.executable)"], { encoding: "utf8" }).trim());
const PY_APP = path.join(path.dirname(PY_STUB), "..", "Resources", "Python.app", "Contents", "MacOS", "Python");
const PY = fs.existsSync(PY_APP) ? fs.realpathSync(PY_APP) : PY_STUB;
const PY_VERSION = execFileSync(PY, ["-I", "-c", "import platform; print(platform.python_version())"], { encoding: "utf8" }).trim();
if (PY.startsWith(os.homedir())) throw new Error(`the sandbox's Python (${PY}) is under the home folder, which the profile hides`);

export const sandboxInfo = { python: PY, python_version: PY_VERSION, profile_sha256: sha(PROFILE_TEMPLATE), launcher_sha256: sha(fs.readFileSync(LAUNCHER)) };

export function programFrom(reply) {
  const blocks = [...String(reply ?? "").matchAll(/```[ \t]*(python3?|py)?[ \t]*\n([\s\S]*?)```/gi)];
  if (!blocks.length) return null;
  const py = blocks.filter((b) => b[1]);
  const code = (py.length ? py : blocks).pop()[2];
  return code.trim() ? code : null;
}

export function runProgram(code, { cpuSec = 20, memMB = 1024, outBytes = 65536, wallSec = 30 } = {}) {
  const base = { ...sandboxInfo, cpu_limit_s: cpuSec, mem_limit_mb: memMB, out_limit_bytes: outBytes, wall_limit_s: wallSec };
  if (!code || !String(code).trim()) return Promise.resolve({ ...base, status: "no program", exit_code: null, signal: null, stdout: "", stderr: "", ms: 0 });
  const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "repl-sbx-")));
  const prog = path.join(tmp, "prog.py");
  fs.writeFileSync(prog, code);
  const profile = PROFILE_TEMPLATE.replaceAll("@TMP@", tmp).replaceAll("@HOME@", fs.realpathSync(os.homedir())).replaceAll("@PY@", PY).replaceAll("@LAUNCHER@", LAUNCHER);
  const pf = path.join(os.tmpdir(), `repl-sbx-profile-${path.basename(tmp)}.sb`);
  fs.writeFileSync(pf, profile);
  const t0 = Date.now();
  return new Promise((resolve) => {
    // /usr/bin/time -l (outside the sandbox) reports the program's peak resident size when it ends, so the memory
    // limit holds however fast an allocation is; the poll below only stops runaway growth early. The three run in
    // their own process group, which a kill takes down whole.
    const child = spawn("/usr/bin/time", ["-l", "/usr/bin/sandbox-exec", "-f", pf, PY, "-I", "-B", LAUNCHER, prog, String(cpuSec)], { cwd: tmp, env: { PATH: "/usr/bin:/bin" }, stdio: ["ignore", "pipe", "pipe"], detached: true });
    let out = Buffer.alloc(0), err = Buffer.alloc(0), why = null;
    const kill = (reason) => { if (!why) { why = reason; try { process.kill(-child.pid, "SIGKILL"); } catch {} } };
    child.stdout.on("data", (d) => { out = Buffer.concat([out, d]); if (out.length > outBytes) kill("output too large"); });
    child.stderr.on("data", (d) => { if (err.length < 65536) err = Buffer.concat([err, d]); });
    const wall = setTimeout(() => kill("timeout"), wallSec * 1000);
    const mem = setInterval(() => {
      try { const kb = execFileSync("/bin/ps", ["-A", "-o", "pgid=,rss="], { encoding: "utf8" }).split("\n").map((l) => l.trim().split(/\s+/)).filter(([g]) => Number(g) === child.pid).reduce((t, [, r]) => t + Number(r), 0); if (kb > memMB * 1024) kill("memory"); } catch {}
    }, 100);
    child.on("close", (codeN, signal) => {
      clearTimeout(wall); clearInterval(mem);
      try { process.kill(-child.pid, "SIGKILL"); } catch {}
      try { fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(pf, { force: true }); } catch {}
      // Split time's report (it comes last, after the program has ended) from the program's own stderr.
      const all = err.toString("utf8"), m = [...all.matchAll(/(?:^|\n)(?:time: command terminated abnormally\n)?\s*[\d.]+ real\s+[\d.]+ user\s+[\d.]+ sys\n/g)].pop();
      const progErr = m ? all.slice(0, m.index) : all, report = m ? all.slice(m.index) : "";
      const peak = Number((/(\d+)\s+maximum resident set size/.exec(report) || [])[1] ?? NaN);
      // time exits with the program's code. When a signal ended the program, time either exits 128 + the signal or, after
      // printing its report, ends itself with the same signal; both are read. SIGXCPU is the CPU-time limit (and the
      // SIGKILL one second after it, if the program ignored SIGXCPU).
      const sig = codeN >= 128 ? ({ 24: "SIGXCPU", 9: "SIGKILL" }[codeN - 128] ?? `signal ${codeN - 128}`) : signal;
      const ms = Date.now() - t0;
      const status = why ?? (peak > memMB * 1024 * 1024 ? "memory" : sig === "SIGXCPU" || (sig === "SIGKILL" && ms >= cpuSec * 1000) ? "timeout" : codeN === 0 ? "ok" : "crash");
      resolve({ ...base, status, exit_code: sig ? null : codeN, signal: sig ?? null, peak_rss_bytes: Number.isFinite(peak) ? peak : null, stdout: out.subarray(0, outBytes).toString("utf8"), stderr: progErr.slice(0, 4096), ms: Date.now() - t0 });
    });
  });
}
