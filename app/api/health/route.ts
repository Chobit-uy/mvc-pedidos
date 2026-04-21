import { NextResponse } from 'next/server';
import { getDb, ensureDb } from '@/lib/db/client';

export async function GET() {
  try {
    await ensureDb();
    const db = getDb();
    await db.execute('SELECT 1');
    return NextResponse.json({
      status: 'ok',
      db: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[Health] Error:', error);
    return NextResponse.json(
      {
        status: 'error',
        db: 'disconnected',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
