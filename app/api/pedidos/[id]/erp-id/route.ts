import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ensureDb } from '@/lib/db/client';
import { updateErpId, getPedidoById } from '@/lib/db/queries';

const PatchErpSchema = z.object({
  erp_pedido_id: z.string().min(1),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDb();
    const { id } = await params;
    const numId = Number(id);

    if (isNaN(numId)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    const body: unknown = await req.json();
    const parsed = PatchErpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation error', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await getPedidoById(numId);
    if (!existing) {
      return NextResponse.json({ error: 'Pedido not found' }, { status: 404 });
    }

    await updateErpId(numId, parsed.data.erp_pedido_id);

    return NextResponse.json({ ok: true, erp_pedido_id: parsed.data.erp_pedido_id });
  } catch (error) {
    console.error('[API /pedidos/[id]/erp-id PATCH] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
