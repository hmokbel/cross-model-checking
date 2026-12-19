"""Launcher for one program from the program checker, run inside the sandbox (lib/sandbox.mjs, lib/sandbox.sb).
It lives in lib/, never in a downloaded-data folder, and is run as: <python> -I -B sandbox_run.py <program.py>
It sets the CPU-time limit and the file-size limit, then runs the program in this same process, so the limits
apply to it. Memory is limited from outside: macOS refuses RLIMIT_AS and RLIMIT_DATA, so sandbox.mjs watches the
process's resident size and kills it past the limit. Network, file writes outside the temp folder, reads of the
home folder, forking and exec are denied by the sandbox profile. The environment is empty apart from PATH."""
import resource, runpy, sys

cpu = int(sys.argv[2]) if len(sys.argv) > 2 else 20
resource.setrlimit(resource.RLIMIT_CPU, (cpu, cpu + 1))         # SIGXCPU at cpu seconds, SIGKILL one second later
resource.setrlimit(resource.RLIMIT_FSIZE, (10 << 20, 10 << 20))  # no file over 10 MB
sys.argv = [sys.argv[1]]
runpy.run_path(sys.argv[0], run_name="__main__")
