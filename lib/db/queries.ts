import { getDb } from './client';
import type {
  Pedido,
  PedidoItem,
  PedidoEvento,
  PedidoConResumen,
  PedidoDetalle,
  EstadoPedido,
  OrigenPedido,
} from '../types';

function rowToPedido(row: Record<string, unknown>): Pedido {
  return {
    id: Number(row.id),
    origen: row.origen as OrigenPedido,
    cliente_nombre: String(row.cliente_nombre ?? ''),
    cliente_telefono: String(row.cliente_telefono ?? ''),
    ml_orden_id: row.ml_orden_id != null ? String(row.ml_orden_id) : null,
    mensaje_original: String(row.mensaje_original ?? ''),
    notas: row.notas != null ? String(row.notas) : null,
    estado: row.estado as EstadoPedido,
    erp_pedido_id: row.erp_pedido_id != null ? String(row.erp_pedido_id) : null,
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  };
}

function rowToItem(row: Record<string, unknown>): PedidoItem {
  return {
    id: Number(row.id),
    pedido_id: Number(row.pedido_id),
    codigo_articulo: row.codigo_articulo != null ? String(row.codigo_articulo) : null,
    descripcion: String(row.descripcion ?? ''),
    cantidad_solicitada: Number(row.cantidad_solicitada ?? 0),
    cantidad_confirmada: row.cantidad_confirmada != null ? Number(row.cantidad_confirmada) : null,
    precio_unitario: row.precio_unitario != null ? Number(row.precio_unitario) : null,
    unidad: row.unidad != null ? String(row.unidad) : null,
    disponible_stock: row.disponible_stock != null ? Number(row.disponible_stock) : null,
  };
}

function rowToEvento(row: Record<string, unknown>): PedidoEvento {
  return {
    id: Number(row.id),
    pedido_id: Number(row.pedido_id),
    tipo: String(row.tipo ?? ''),
    descripcion: row.descripcion != null ? String(row.descripcion) : null,
    usuario: String(row.usuario ?? 'sistema'),
    created_at: String(row.created_at ?? ''),
  };
}

export interface ListPedidosParams {
  estado?: string;
  origen?: string;
  fecha?: string;
  limit?: number;
  offset?: number;
}

export async function listPedidos(params: ListPedidosParams = {}): Promise<PedidoConResumen[]> {
  const db = getDb();
  const conditions: string[] = [];
  const args: (string | number)[] = [];

  if (params.estado) {
    conditions.push('p.estado = ?');
    args.push(params.estado);
  }
  if (params.origen) {
    conditions.push('p.origen = ?');
    args.push(params.origen);
  }
  if (params.fecha) {
    conditions.push("date(p.created_at) = date(?)");
    args.push(params.fecha);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = params.limit ?? 100;
  const offset = params.offset ?? 0;
  args.push(limit, offset);

  const sql = `
    SELECT
      p.*,
      COUNT(pi.id) AS total_items,
      SUM(CASE WHEN pi.disponible_stock = 0 THEN 1 ELSE 0 END) AS items_sin_stock,
      GROUP_CONCAT(pi.descripcion, ' | ') AS items_resumen
    FROM pedidos p
    LEFT JOIN pedido_items pi ON pi.pedido_id = p.id
    ${where}
    GROUP BY p.id
    ORDER BY p.created_at DESC
    LIMIT ? OFFSET ?
  `;

  const result = await db.execute({ sql, args });

  return result.rows.map((row) => {
    const base = rowToPedido(row as Record<string, unknown>);
    return {
      ...base,
      total_items: Number((row as Record<string, unknown>).total_items ?? 0),
      items_sin_stock: Number((row as Record<string, unknown>).items_sin_stock ?? 0),
      items_resumen:
        (row as Record<string, unknown>).items_resumen != null
          ? String((row as Record<string, unknown>).items_resumen)
          : null,
    };
  });
}

export async function getPedidoById(id: number): Promise<PedidoDetalle | null> {
  const db = getDb();

  const pedidoResult = await db.execute({
    sql: 'SELECT * FROM pedidos WHERE id = ?',
    args: [id],
  });

  if (pedidoResult.rows.length === 0) return null;

  const pedido = rowToPedido(pedidoResult.rows[0] as Record<string, unknown>);

  const itemsResult = await db.execute({
    sql: 'SELECT * FROM pedido_items WHERE pedido_id = ? ORDER BY id',
    args: [id],
  });

  const eventosResult = await db.execute({
    sql: 'SELECT * FROM pedido_eventos WHERE pedido_id = ? ORDER BY created_at DESC',
    args: [id],
  });

  return {
    pedido,
    items: itemsResult.rows.map((r) => rowToItem(r as Record<string, unknown>)),
    eventos: eventosResult.rows.map((r) => rowToEvento(r as Record<string, unknown>)),
  };
}

export async function getStats(): Promise<{ stats: Record<string, number>; last_updated: string | null }> {
  const db = getDb();

  const result = await db.execute(`
    SELECT estado, COUNT(*) as count FROM pedidos GROUP BY estado
  `);

  const stats: Record<string, number> = {};
  for (const row of result.rows) {
    const r = row as Record<string, unknown>;
    stats[String(r.estado)] = Number(r.count);
  }

  const lastResult = await db.execute(
    'SELECT MAX(updated_at) as last_updated FROM pedidos'
  );
  const last_updated =
    lastResult.rows[0] != null
      ? ((lastResult.rows[0] as Record<string, unknown>).last_updated as string | null) ?? null
      : null;

  return { stats, last_updated };
}

export async function updateEstado(
  pedidoId: number,
  estado: EstadoPedido,
  usuario: string
): Promise<void> {
  const db = getDb();
  await db.execute({
    sql: 'UPDATE pedidos SET estado = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    args: [estado, pedidoId],
  });
  await db.execute({
    sql: "INSERT INTO pedido_eventos (pedido_id, tipo, descripcion, usuario) VALUES (?, 'estado_cambiado', ?, ?)",
    args: [pedidoId, `Estado cambiado a: ${estado}`, usuario],
  });
}

export async function updateErpId(pedidoId: number, erpId: string): Promise<void> {
  const db = getDb();
  await db.execute({
    sql: 'UPDATE pedidos SET erp_pedido_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    args: [erpId, pedidoId],
  });
  await db.execute({
    sql: "INSERT INTO pedido_eventos (pedido_id, tipo, descripcion, usuario) VALUES (?, 'erp_id_asignado', ?, 'operador')",
    args: [pedidoId, `ERP ID asignado: ${erpId}`],
  });
}

export interface CreatePedidoInput {
  origen: OrigenPedido;
  cliente_nombre: string;
  cliente_telefono: string;
  ml_orden_id?: string | null;
  mensaje_original: string;
  notas?: string | null;
  estado?: EstadoPedido;
  items: Array<{
    codigo_articulo?: string | null;
    descripcion: string;
    cantidad_solicitada: number;
    cantidad_confirmada?: number | null;
    precio_unitario?: number | null;
    unidad?: string | null;
    disponible_stock?: number | null;
  }>;
}

export async function createPedido(input: CreatePedidoInput): Promise<number> {
  const db = getDb();

  const result = await db.execute({
    sql: `INSERT INTO pedidos (origen, cliente_nombre, cliente_telefono, ml_orden_id, mensaje_original, notas, estado)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    args: [
      input.origen,
      input.cliente_nombre,
      input.cliente_telefono,
      input.ml_orden_id ?? null,
      input.mensaje_original,
      input.notas ?? null,
      input.estado ?? 'recibido',
    ],
  });

  const pedidoId = Number(result.lastInsertRowid);

  for (const item of input.items) {
    await db.execute({
      sql: `INSERT INTO pedido_items (pedido_id, codigo_articulo, descripcion, cantidad_solicitada, cantidad_confirmada, precio_unitario, unidad, disponible_stock)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        pedidoId,
        item.codigo_articulo ?? null,
        item.descripcion,
        item.cantidad_solicitada,
        item.cantidad_confirmada ?? item.cantidad_solicitada,
        item.precio_unitario ?? null,
        item.unidad ?? null,
        item.disponible_stock ?? null,
      ],
    });
  }

  await db.execute({
    sql: "INSERT INTO pedido_eventos (pedido_id, tipo, descripcion, usuario) VALUES (?, 'creado', 'Pedido creado', 'sistema')",
    args: [pedidoId],
  });

  return pedidoId;
}
