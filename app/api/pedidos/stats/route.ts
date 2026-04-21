import { NextResponse } from 'next/server';
import { ensureDb } from '@/lib/db/client';
import { getStats } from '@/lib/db/queries';

export async function GET() {
  try {
    await ensureDb();
    const { stats, last_updated } = await getStats();
    return NextResponse.json({ stats, last_updated });
  } catch (error) {
    console.error('[API /pedidos/stats GET] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
