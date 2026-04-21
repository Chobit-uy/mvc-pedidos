import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ensureDb } from '@/lib/db/client';
import { createPedido } from '@/lib/db/queries';
import { getDb } from '@/lib/db/client';
import { parsePedidoFromText } from '@/lib/services/groq';
import { buscarProducto } from '@/lib/services/psig';

const WebhookSchema = z.object({
  remitente_telefono: z.string(),
  remitente_nombre: z.string().optional().nullable(),
  mensaje: z.string().min(1),
  tipo: z.string().optional().default('mensaje'),
});

// Keywords that suggest it's an order, not a status query
const ORDER_KEYWORDS = [
  'necesito', 'quiero', 'pedido', 'pedir', 'comprar', 'cotizar',
  'solicito', 'necesitamos', 'mandame', 'enviame', 'necesitan',
  'x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8', 'x9', 'x10',
  'unidad', 'unidades', 'kit', 'set',
];

function looksLikeOrder(text: string): boolean {
  const lower = text.toLowerCase();
  return ORDER_KEYWORDS.some((kw) => lower.includes(kw));
}

export async function POST(req: NextRequest) {
  try {
    // Validate webhook secret
    const secret = req.headers.get('x-webhook-secret');
    if (secret !== process.env.WEBHOOK_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await ensureDb();
    const body: unknown = await req.json();
    const parsed = WebhookSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation error', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { remitente_telefono, remitente_nombre, mensaje } = parsed.data;
    const db = getDb();

    // Check if this looks like an order or should be discarded
    if (!looksLikeOrder(mensaje)) {
      // Log as discarded message
      await db.execute({
        sql: `INSERT INTO mensajes_descartados (remitente_telefono, remitente_nombre, mensaje, motivo_descarte)
              VALUES (?, ?, ?, ?)`,
        args: [remitente_telefono, remitente_nombre ?? null, mensaje, 'no_parece_pedido'],
      });
      return NextResponse.json({ status: 'discarded', reason: 'no_parece_pedido' });
    }

    // Parse with Groq
    let items: Array<{
      codigo_articulo: string | null;
      descripcion: string;
      cantidad_solicitada: number;
      precio_unitario: number | null;
      unidad: string | null;
      disponible_stock: number | null;
    }> = [];

    try {
      const groqResult = await parsePedidoFromText(mensaje);
      items = groqResult.items.map((item) => {
        const producto = item.codigo_articulo ? buscarProducto(item.codigo_articulo) : null;
        return {
          codigo_articulo: item.codigo_articulo ?? producto?.codigo ?? null,
          descripcion: item.descripcion,
          cantidad_solicitada: item.cantidad,
          precio_unitario: item.precio_unitario ?? producto?.precio ?? null,
          unidad: item.unidad ?? producto?.unidad ?? null,
          disponible_stock: producto != null ? (producto.stock > 0 ? 1 : 0) : null,
        };
      });
    } catch (err) {
      console.error('[Webhook] Groq parse error:', err);
      // Still create the order but without parsed items — with a placeholder
      items = [{ codigo_articulo: null, descripcion: 'Ver mensaje original', cantidad_solicitada: 1, precio_unitario: null, unidad: null, disponible_stock: null }];
    }

    if (items.length === 0) {
      await db.execute({
        sql: `INSERT INTO mensajes_descartados (remitente_telefono, remitente_nombre, mensaje, motivo_descarte)
              VALUES (?, ?, ?, ?)`,
        args: [remitente_telefono, remitente_nombre ?? null, mensaje, 'sin_items'],
      });
      return NextResponse.json({ status: 'discarded', reason: 'sin_items' });
    }

    const pedidoId = await createPedido({
      origen: 'whatsapp_directo',
      cliente_nombre: remitente_nombre ?? remitente_telefono,
      cliente_telefono: remitente_telefono,
      mensaje_original: mensaje,
      notas: null,
      estado: 'recibido',
      items,
    });

    return NextResponse.json({ status: 'created', pedido_id: pedidoId }, { status: 201 });
  } catch (error) {
    console.error('[Webhook] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
