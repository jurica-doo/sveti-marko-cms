/**
 * `payload migrate` for the Vercel build, made to survive a busy database.
 *
 * Why this exists
 * ---------------
 * The build step used to be a bare `payload migrate`. That meant every deploy —
 * even one with no new migrations, which is almost all of them — had to reach
 * Postgres on the first try or the whole build died. On 18 Dec 2026 a deploy
 * failed with:
 *
 *     (EMAXCONN) max client connections reached, limit: 200
 *
 * Nothing was wrong with the database: it had 2 app connections out of 60. The
 * limit that was hit belongs to Supabase's connection pooler (Supavisor), which
 * accepts 200 *client* connections per project. A deploy of the web project had
 * started seconds earlier and was prerendering about a hundred pages, each
 * lambda holding up to ten pooler clients while it read the CMS REST API. The
 * pooler ran out of client slots for a few seconds, and the CMS build happened
 * to ask for one of them in that window.
 *
 * Two changes make that survivable:
 *
 *   1. Migrations connect in *session* mode (port 5432) rather than transaction
 *      mode (6543). Transaction pooling is right for the serverless runtime —
 *      see the long note in `src/payload.config.ts` — but it is the wrong
 *      channel for DDL, and it is the mode the runtime traffic saturates. The
 *      URL is derived from `DATABASE_URL` by swapping the port, so there is no
 *      second secret to keep in step.
 *
 *   2. A failure to *connect* is retried with a growing delay. A pooler burst
 *      lasts seconds; a build should wait it out rather than go red.
 *
 * What is deliberately NOT retried: a migration that connects and then fails.
 * That is a real problem with the migration itself, and repeating it could
 * leave the schema half-changed. Only connection failures get another go.
 */

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * `npm run` puts `node_modules/.bin` on PATH, but `node scripts/migrate.mjs`
 * does not, so the binary is resolved from the project rather than trusted to
 * be found. Falls back to the bare name, which is what PATH would have given.
 */
function payloadBin() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const local = join(root, 'node_modules', '.bin', 'payload');
  return existsSync(local) ? local : 'payload';
}

/**
 * On Vercel `DATABASE_URL` is a real environment variable. Locally it lives in
 * `.env`, which Payload reads for itself but plain Node does not — so without
 * this the port swap below would silently do nothing on a developer's machine
 * and the two environments would not behave the same way.
 *
 * Only `DATABASE_URL` is read, and only when it is not already set.
 */
function databaseUrlFromEnvFile() {
  for (const file of ['.env.local', '.env']) {
    try {
      for (const line of readFileSync(file, 'utf8').split('\n')) {
        const match = /^\s*DATABASE_URL\s*=\s*(.*)$/.exec(line);
        if (match) return match[1].trim().replace(/^["']|["']$/g, '');
      }
    } catch {
      // No such file: try the next one.
    }
  }
  return undefined;
}

const ATTEMPTS = 4;
const BACKOFF_MS = [5_000, 15_000, 30_000];

/**
 * Payload wraps every connection failure in the same "cannot connect to
 * Postgres" sentence, so the cause has to be read out of the detail. These are
 * the ones that will never come right on their own — wrong credentials, a
 * database or role that does not exist, a pooler that does not know this
 * tenant. Waiting changes nothing, so they fail at once.
 */
const PERMANENT = [
  'password authentication failed',
  'no pg_hba.conf entry',
  'Tenant or user not found',
  'does not exist',
  'permission denied',
  'SASL',
];

/** Connection errors worth waiting out, as they appear in Payload's output. */
const TRANSIENT = [
  'EMAXCONN',
  'max client connections',
  'ECONNREFUSED',
  'ETIMEDOUT',
  'ECONNRESET',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'Connection terminated',
  'timeout expired',
  'cannot connect to Postgres',
  'too many clients',
  'server closed the connection',
];

/**
 * Transaction pooler (6543) → session pooler (5432), same host and credentials.
 * Anything else is passed through untouched: a direct connection, a local
 * Postgres, or a URL that already names 5432 all need no help.
 */
function sessionModeUrl(raw) {
  if (!raw) return { url: raw, changed: false };
  try {
    const u = new URL(raw);
    if (u.port !== '6543') return { url: raw, changed: false };
    u.port = '5432';
    return { url: u.toString(), changed: true };
  } catch {
    // Not a URL we can parse — leave it exactly as it is.
    return { url: raw, changed: false };
  }
}

const configured = process.env.DATABASE_URL || databaseUrlFromEnvFile();
const { url, changed } = sessionModeUrl(configured);
console.log(
  changed
    ? 'migrate: using session mode (port 5432) for this step'
    : 'migrate: using DATABASE_URL as configured',
);

for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
  const result = spawnSync(
    payloadBin(),
    ['migrate'],
    {
      // Payload reads DATABASE_URL through the config, so the session URL is
      // handed to the child only. The runtime keeps the transaction pooler.
      // `url` is only forced when we actually found one, so a missing
      // DATABASE_URL still fails the way Payload itself would report it.
      env: {
        ...process.env,
        ...(url ? { DATABASE_URL: url } : {}),
        NODE_OPTIONS: '--no-deprecation',
      },
      encoding: 'utf8',
      shell: process.platform === 'win32',
    },
  );

  // Payload prints the interesting part to stderr, so both streams are shown
  // and both are searched for a transient failure.
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);

  if (result.error) {
    console.error(`migrate: could not start payload — ${result.error.message}`);
    process.exit(1);
  }

  if (result.status === 0) {
    if (attempt > 1) console.log(`migrate: succeeded on attempt ${attempt}`);
    process.exit(0);
  }

  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
  const permanent = PERMANENT.find((needle) => output.includes(needle));

  if (permanent) {
    console.error(`migrate: failed for a reason waiting will not fix ("${permanent}") — not retrying.`);
    process.exit(result.status ?? 1);
  }

  if (!TRANSIENT.some((needle) => output.includes(needle))) {
    console.error('migrate: failed, and not with a connection error — not retrying.');
    process.exit(result.status ?? 1);
  }

  if (attempt === ATTEMPTS) {
    console.error(`migrate: still cannot reach the database after ${ATTEMPTS} attempts.`);
    process.exit(result.status ?? 1);
  }

  const wait = BACKOFF_MS[attempt - 1];
  console.error(
    `migrate: database busy (attempt ${attempt}/${ATTEMPTS}) — retrying in ${wait / 1000}s`,
  );
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, wait);
}
