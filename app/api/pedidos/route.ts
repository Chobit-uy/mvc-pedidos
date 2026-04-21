import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ensureDb } from '@/lib/db/client';
import { listPedidos, createPedido } from '@/lib/db/queries';
import { parsePedidoFromText } from '@/lib/services/groq';
import { buscarProducto } from '@/lib/services/psig';
import { ORIGENES_VALIDOS } from '@/lib/constants';

export async function GET(req: NextRequest) {
  try {
    await ensureDb();
    const { searchParams } = new URL(req.url);

    const params = {
      estado: searchParams.get('estado') ?? undefined,
      origen: searchParams.get('origen') ?? undefined,
      fecha: searchParams.get('fecha') ?? undefined,
      limit: searchParams.get('limit') ? Number(searchParams.get('limit')) : undefined,
      offset: searchParams.get('offset') ? Number(searchParams.get('offset')) : undefined,
    };

    const pedidos = await listPedidos(params);
    return NextResponse.json({ pedidos });
  } catch (error) {
    console.error('[API /pedidos GET] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

const CreatePedidoSchema = z.object({
  origen: z.enum(['whatsapp_directo', 'mercadolibre', 'manual']),
  cliente_nombre: z.string().min(1),
  cliente_telefono: z.string().min(1),
  ml_orden_id: z.string().optional().nullable(),
  mensaje_original: z.string().min(1),
  notas: z.string().optional().nullable(),
  use_ai: z.boolean().optional().default(false),
  items: z
    .array(
      z.object({
        codigo_articulo: z.string().optional().nullable(),
        descripcion: z.string().min(1),
        cantidad_solicitada: z.number().positive(),
        precio_unitario: z.number().optional().nullable(),
        unidad: z.string().optional().nullable(),
        disponible_stock: z.number().optional().nullable(),
      })
    )
    .optional(),
});

export async function POST(req: NextRequest) {
  try {
    await ensureDb();
    const body: unknown = await req.json();
    const parsed = CreatePedidoSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation error', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    let items = data.items ?? [];

    // If use_ai flag and no items provided, parse with Groq
    if (data.use_ai && items.length === 0) {
      const groqResult = await parsePedidoFromText(data.mensaje_original);
      items = groqResult.items.map((item) => {
        // Try to enrich from PSIG mock catalog
        const producto = item.codigo_articulo
          ? buscarProducto(item.codigo_articulo)
          : null;
        return {
          codigo_articulo: item.codigo_articulo ?? producto?.codigo ?? null,
          descripcion: item.descripcion,
          cantidad_solicitada: item.cantidad,
          precio_unitario: item.precio_unitario ?? producto?.precio ?? null,
          unidad: item.unidad ?? producto?.unidad ?? null,
          disponible_stock: producto != null ? (producto.stock > 0 ? 1 : 0) : null,
        };
      });
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: 'El pedido debe tener al menos un item' },
        { status: 400 }
      );
    }

    const pedidoId = await createPedido({
      origen: data.origen,
      cliente_nombre: data.cliente_nombre,
      cliente_telefono: data.cliente_telefono,
      ml_orden_id: data.ml_orden_id,
      mensaje_original: data.mensaje_original,
      notas: data.notas,
      items,
    });

    return NextResponse.json({ id: pedidoId }, { status: 201 });
  } catch (error) {
    console.error('[API /pedidos POST] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Silence unused import warning
void ORIGENES_VALIDOS;
