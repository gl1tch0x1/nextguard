/**
 * Dependency-free smoke test for CI.
 *
 * Boots the API on an isolated port without MongoDB and verifies the public
 * fallback surface, auth guards, and password-reset contract. This catches the
 * regressions that previously shipped (broken build, leaked lesson content,
 * mismatched reset fields, missing auth checks) without requiring a database.
 */
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(__dirname, '..');
const port = Number(process.env.SMOKE_PORT) || 5099;
const base = `http://127.0.0.1:${port}/api`;

const child = spawn(process.execPath, ['index.js'], {
  cwd: serverDir,
  env: {
    ...process.env,
    PORT: String(port),
    NODE_ENV: 'test',
    MONGODB_URI: '',
    ENABLE_DEMO_ACCOUNTS: 'true',
    ENABLE_DEMO_CHECKOUT: 'true',
    JWT_SECRET: process.env.JWT_SECRET || 'smoke-test-secret-with-at-least-32-characters'
  },
  stdio: ['ignore', 'pipe', 'pipe']
});

let serverLog = '';
child.stdout.on('data', (chunk) => { serverLog += chunk.toString(); });
child.stderr.on('data', (chunk) => { serverLog += chunk.toString(); });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(`${base}/health`);
      if (response.ok) return;
    } catch {
      /* not ready yet */
    }
    await sleep(200);
  }
  throw new Error(`API did not start in time.\n${serverLog}`);
}

let failures = 0;
function check(name, condition, detail = '') {
  if (condition) {
    console.log(`PASS  ${name}`);
  } else {
    failures += 1;
    console.error(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

async function run() {
  await waitForServer();

  const health = await fetch(`${base}/health`);
  check('health returns 200', health.status === 200);

  const coursesResponse = await fetch(`${base}/courses`);
  const courses = await coursesResponse.json();
  check('course catalogue loads', coursesResponse.ok && Array.isArray(courses.courses) && courses.courses.length > 0);
  check('catalogue hides lesson payloads', courses.courses.every((course) => !course.lessons));

  const slug = courses.courses[0].slug;
  const detailResponse = await fetch(`${base}/courses/${encodeURIComponent(slug)}`);
  const detail = await detailResponse.json();
  const lessons = detail.course?.lessons || [];
  check('public course detail loads', detailResponse.ok && Boolean(detail.course));
  check('public course detail hides lesson content', lessons.every((lesson) => !lesson.content));
  check(
    'public course detail hides quiz answers',
    lessons.every((lesson) => (lesson.quiz || []).every((q) => q.correctIndex === undefined && q.explanation === undefined))
  );

  const protectedCourses = await fetch(`${base}/lms/my-courses`);
  check('LMS requires authentication', protectedCourses.status === 401);

  const protectedOrders = await fetch(`${base}/orders`);
  check('orders require authentication', protectedOrders.status === 401);

  const login = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'demo@nexguard.io', password: 'nextguard.io' })
  });
  const loginBody = await login.json();
  check('demo administrator can sign in', login.ok && loginBody.user?.role === 'administrator');

  if (process.env.VERCEL === '1') {
    const cookie = login.headers.get('set-cookie')?.split(';', 1)[0];
    const upload = await fetch(`${base}/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(cookie ? { Cookie: cookie } : {})
      },
      body: JSON.stringify({ image: 'data:image/png;base64,not-used' })
    });
    const uploadBody = await upload.json();
    check(
      'Vercel uploads fail explicitly without Blob storage',
      upload.status === 503 && /storage is not configured/i.test(uploadBody.error || '')
    );
  }

  const reset = await fetch(`${base}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'nobody@example.com', token: 'ABCDEFGHJK', newPassword: 'correct-horse-battery' })
  });
  const resetBody = await reset.json();
  check(
    'password reset accepts the documented token field',
    reset.status !== 400 || !/required/i.test(resetBody.error || ''),
    resetBody.error
  );
}

run()
  .catch((error) => {
    failures += 1;
    console.error(error.message);
  })
  .finally(() => {
    child.kill('SIGTERM');
    setTimeout(() => {
      try { child.kill('SIGKILL'); } catch { /* already gone */ }
      process.exit(failures === 0 ? 0 : 1);
    }, 500);
  });
