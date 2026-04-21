import { NextRequest, NextResponse } from 'next/server';
import { ensureDb } from '@/lib/db/client';
import { getPedidoById } from '@/lib/db/queries';
import { generarMensajeConfirmacion } from '@/lib/services/notificaciones';
import { buildWhatsAppLink } from '@/lib/utils';

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDb();
    const { id } = await params;
    const numId = Number(id);

    if (isNaN(numId)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    const detail = await getPedidoById(numId);
    if (!detail) {
      return NextResponse.json({ error: 'Pedido not found' }, { status: 404 });
    }

    const mensaje = generarMensajeConfirmacion(detail.pedido, detail.items);
    const whatsappLink = detail.pedido.cliente_telefono
      ? buildWhatsAppLink(detail.pedido.cliente_telefono, mensaje)
      : null;

    return NextResponse.json({
      mensaje,
      whatsapp_link: whatsappLink,
      telefono: detail.pedido.cliente_telefono,
    });
  } catch (error) {
    console.error('[API /pedidos/[id]/confirmar-cliente POST] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
