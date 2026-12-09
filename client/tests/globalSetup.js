import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';

const serverDir = path.resolve(import.meta.dirname, '../../server');
const env = {
  ...process.env,
  NODE_ENV: 'development',
  PORT: '5055',
  CLIENT_URL: 'http://localhost:3000',
  MONGODB_URI: process.env.UI_TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/campus-cart-uitest',
  IMAGE_STORAGE: 'mock',
  JWT_SECRET: 'ui-test-secret-ui-test-secret-ui-test-1234',
};
let child;

export async function setup() {
  const seeded = spawnSync('node', ['src/seed/seed.js', '--wipe'], { cwd: serverDir, env, encoding: 'utf8' });
  if (seeded.status !== 0) throw new Error(`seed failed: ${seeded.stderr || seeded.stdout}`);
  child = spawn('node', ['src/server.js'], { cwd: serverDir, env, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch('http://127.0.0.1:5055/api/health');
      if (r.ok) return;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('API did not start');
}

export async function teardown() {
  child?.kill('SIGTERM');
}
