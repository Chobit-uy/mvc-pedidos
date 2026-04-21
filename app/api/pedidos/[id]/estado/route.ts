import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ensureDb } from '@/lib/db/client';
import { updateEstado, getPedidoById } from '@/lib/db/queries';
import { ESTADOS_VALIDOS } from '@/lib/constants';
import type { EstadoPedido } from '@/lib/types';

const PatchEstadoSchema = z.object({
  estado: z.enum(ESTADOS_VALIDOS as [EstadoPedido, ...EstadoPedido[]]),
  usuario: z.string().optional().default('operador'),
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
    const parsed = PatchEstadoSchema.safeParse(body);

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

    await updateEstado(numId, parsed.data.estado, parsed.data.usuario);

    return NextResponse.json({ ok: true, estado: parsed.data.estado });
  } catch (error) {
    console.error('[API /pedidos/[id]/estado PATCH] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
