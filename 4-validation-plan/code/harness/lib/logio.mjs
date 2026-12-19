// Crash-safe storage for the replication.
//   writeJsonAtomic(file, obj)  - write to file.tmp, fsync, rename: a reader sees the old or the new file, never half.
//   appendGz(file, record)      - append one JSON record to a gzipped JSONL file as its own gzip member, then fsync.
//                                 Append-only: nothing already written is rewritten. `gzip -dc file` reads it all.
//   readGz(file, {omit})        - every complete record. A record cut off by a crash or power cut is skipped and
//                                 counted (returned as .truncated), never fatal. omit: top-level fields dropped from
//                                 each record as it is read (Deviation 3).
//   readJsonl(file)             - plain JSONL, skipping a cut-off last line.
import fs from "node:fs";
import zlib from "node:zlib";

export function writeJsonAtomic(file, obj) {
  const tmp = `${file}.tmp`, fd = fs.openSync(tmp, "w");
  try { fs.writeSync(fd, JSON.stringify(obj, null, 1)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, file);
}

const fds = new Map();
export function appendGz(file, record) {
  let fd = fds.get(file);
  if (fd == null) { fd = fs.openSync(file, "a"); fds.set(file, fd); }
  fs.writeSync(fd, zlib.gzipSync(JSON.stringify(record) + "\n"));
  fs.fsyncSync(fd);
}
export function closeAll() { for (const fd of fds.values()) try { fs.closeSync(fd); } catch {} fds.clear(); }

// Decompresses to a Buffer and parses it line by line (Deviation 3). The frozen version turned the whole decompressed
// file into one string, and a log past V8's largest string (536,870,888 characters) then read as empty. A newline
// byte never occurs inside a UTF-8 character, so splitting the bytes gives the same lines as splitting the string.
export function readGz(file, { omit = [] } = {}) {
  const out = [];
  out.truncated = 0;
  if (!fs.existsSync(file)) return out;
  const buf = fs.readFileSync(file);
  let data;
  try { data = zlib.gunzipSync(buf); }
  catch {
    // A cut-off final member: take what decompresses, flushing what's there.
    try { data = zlib.gunzipSync(buf, { finishFlush: zlib.constants.Z_SYNC_FLUSH }); } catch { data = Buffer.alloc(0); }
    out.truncated++;
  }
  const cut = out.truncated > 0;
  for (let i = 0; i < data.length; ) {
    let j = data.indexOf(10, i);
    if (j < 0) j = data.length;
    if (j > i) {
      try { const r = JSON.parse(data.toString("utf8", i, j)); for (const k of omit) delete r[k]; out.push(r); }
      catch { if (!cut) out.truncated++; } // a cut member's partial line is the same damage
    }
    i = j + 1;
  }
  return out;
}

export function readJsonl(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
}
