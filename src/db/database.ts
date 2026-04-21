import { createClient, Client } from '@libsql/client';
import { readFileSync } from 'fs';
import { join } from 'path';
import 'dotenv/config';

let _client: Client | null = null;

export function getDb(): Client {
  if (!_client) {
    _client = createClient({
      url: process.env.TURSO_DB_URL || 'file:./data/pedidos.db',
      authToken: process.env.TURSO_AUTH_TOKEN || undefined,
    });
  }
  return _client;
}

export async function initDb(): Promise<void> {
  const db = getDb();
  const schemaPath = join(__dirname, 'schema.sql');
  const schema = readFileSync(schemaPath, 'utf-8');

  // Remove comment lines, split on semicolons, run each statement
  const cleaned = schema
    .split('\n')
    .filter(line => !line.trim().startsWith('--'))
    .join('\n');
  const statements = cleaned
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  for (const stmt of statements) {
    await db.execute(stmt);
  }
  console.log('[DB] Schema initialized');
}

// Run directly to init DB
if (require.main === module) {
  initDb().then(() => {
    console.log('[DB] Done');
    process.exit(0);
  }).catch(err => {
    console.error('[DB] Error:', err);
    process.exit(1);
  });
}
