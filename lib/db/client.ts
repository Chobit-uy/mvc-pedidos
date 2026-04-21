import { createClient } from '@libsql/client';
import { readFileSync } from 'fs';
import { resolve } from 'path';

type LibSqlClient = ReturnType<typeof createClient>;

let _client: LibSqlClient | null = null;
let initPromise: Promise<void> | null = null;

export function getDb(): LibSqlClient {
  if (!_client) {
    const url = process.env.TURSO_DB_URL;
    if (!url) throw new Error('TURSO_DB_URL not set');
    _client = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return _client;
}

export async function initDb(): Promise<void> {
  const db = getDb();
  const schemaPath = resolve(process.cwd(), 'lib/db/schema.sql');
  const sql = readFileSync(schemaPath, 'utf-8');
  const statements = sql
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('--'));

  for (const stmt of statements) {
    await db.execute(stmt);
  }
  console.log('[DB] Schema initialized');
}

export function ensureDb(): Promise<void> {
  if (!initPromise) {
    initPromise = initDb().catch((err) => {
      // Reset on failure so it can be retried
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
