import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const nextBin = path.join(rootDir, 'node_modules', '.bin', 'next');
const buildIdPath = path.join(rootDir, '.next', 'BUILD_ID');

const args = process.argv.slice(2);
let port = process.env.PORT || '3000';
let host = process.env.HOST || '0.0.0.0';

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg.startsWith('--port=')) {
    port = arg.slice('--port='.length);
  } else if ((arg === '--port' || arg === '-p') && args[i + 1]) {
    port = args[i + 1];
    i += 1;
  } else if (arg.startsWith('--host=')) {
    host = arg.slice('--host='.length);
  } else if ((arg === '--host' || arg === '-H') && args[i + 1]) {
    host = args[i + 1];
    i += 1;
  }
}

const env = {
  ...process.env,
  NEXT_TELEMETRY_DISABLED: '1',
};

const useDevMode = process.env.NEXT_DEV === '1' && process.env.DISABLE_HMR !== 'true';

let nextArgs;
if (useDevMode) {
  nextArgs = ['dev', '--webpack', '-p', String(port), '-H', String(host)];
} else {
  if (!fs.existsSync(buildIdPath)) {
    const buildResult = spawnSync(nextBin, ['build'], {
      cwd: rootDir,
      stdio: 'inherit',
      env,
    });
    if (buildResult.status !== 0) {
      process.exit(buildResult.status ?? 1);
    }
  }
  nextArgs = ['start', '-p', String(port), '-H', String(host)];
}

const child = spawn(nextBin, nextArgs, {
  cwd: rootDir,
  stdio: ['ignore', 'pipe', 'pipe'],
  env,
});

const safeWrite = (stream, chunk) => {
  if (!stream.destroyed && stream.writable) {
    try {
      stream.write(chunk);
    } catch {
      // Ignore EPIPE when stdout/stderr pipe disconnects.
    }
  }
};

process.stdout.on('error', () => {});
process.stderr.on('error', () => {});
child.stdout.on('data', (chunk) => safeWrite(process.stdout, chunk));
child.stderr.on('data', (chunk) => safeWrite(process.stderr, chunk));

const forwardSignal = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on('SIGINT', () => forwardSignal('SIGINT'));
process.on('SIGTERM', () => forwardSignal('SIGTERM'));

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
