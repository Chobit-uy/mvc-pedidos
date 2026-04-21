'use server';

import { revalidatePath } from 'next/cache';
import { getDb, ensureDb } from '@/lib/db/client';
import { updateEstado, updateErpId, createPedido, getPedidoById } from '@/lib/db/queries';
import { parsePedidoFromText } from '@/lib/services/groq';
import { buscarProducto } from '@/lib/services/psig';
import { ESTADOS_VALIDOS } from '@/lib/constants';
import type { EstadoPedido, OrigenPedido } from '@/lib/types';

function revalidateAll() {
  revalidatePath('/deposito');
  revalidatePath('/facturacion');
  revalidatePath('/logistica');
  revalidatePath('/pedidos/listado');
}

export async function changeEstado(
  pedidoId: number,
  estado: string,
  usuario = 'operador'
): Promise<void> {
  if (!ESTADOS_VALIDOS.includes(estado as EstadoPedido)) {
    throw new Error(`Estado inválido: ${estado}`);
  }

  await ensureDb();
  await updateEstado(pedidoId, estado as EstadoPedido, usuario);
  revalidateAll();
}

export async function setErpId(pedidoId: number, erpId: string): Promise<void> {
  if (!erpId.trim()) throw new Error('ERP ID no puede estar vacío');

  await ensureDb();
  await updateErpId(pedidoId, erpId.trim());

  // Also mark as facturado if not already
  const detail = await getPedidoById(pedidoId);
  if (detail && detail.pedido.estado === 'listo') {
    await updateEstado(pedidoId, 'facturado', 'facturacion');
  }

  revalidateAll();
}

export async function facturarPedido(pedidoId: number, erpId: string): Promise<void> {
  if (!erpId.trim()) throw new Error('ERP ID no puede estar vacío');

  await ensureDb();
  await updateErpId(pedidoId, erpId.trim());
  await updateEstado(pedidoId, 'facturado', 'facturacion');
  revalidateAll();
}

export async function marcarEnRuta(pedidoId: number, cadete?: string): Promise<void> {
  await ensureDb();
  const db = getDb();

  await updateEstado(pedidoId, 'en_ruta', 'logistica');

  if (cadete) {
    await db.execute({
      sql: "INSERT INTO pedido_eventos (pedido_id, tipo, descripcion, usuario) VALUES (?, 'cadete_asignado', ?, 'logistica')",
      args: [pedidoId, `Cadete asignado: ${cadete}`],
    });
  }

  revalidateAll();
}

export async function marcarEntregado(pedidoId: number): Promise<void> {
  await ensureDb();
  await updateEstado(pedidoId, 'entregado', 'logistica');
  revalidateAll();
}

export async function marcarRequiereRevision(
  pedidoId: number,
  motivo?: string
): Promise<void> {
  await ensureDb();
  const db = getDb();

  await updateEstado(pedidoId, 'requiere_revision', 'operador');

  if (motivo) {
    await db.execute({
      sql: "INSERT INTO pedido_eventos (pedido_id, tipo, descripcion, usuario) VALUES (?, 'problema_reportado', ?, 'operador')",
      args: [pedidoId, motivo],
    });
  }

  revalidateAll();
}

export interface CreatePedidoFormData {
  origen: OrigenPedido;
  cliente_nombre: string;
  cliente_telefono: string;
  ml_orden_id?: string;
  mensaje_original: string;
  notas?: string;
  use_ai?: boolean;
  items?: Array<{
    descripcion: string;
    cantidad_solicitada: number;
    codigo_articulo?: string;
    precio_unitario?: number;
    unidad?: string;
  }>;
}

export async function createPedidoAction(
  data: CreatePedidoFormData
): Promise<{ id: number }> {
  await ensureDb();

  let items: Array<{
    codigo_articulo: string | null;
    descripcion: string;
    cantidad_solicitada: number;
    precio_unitario: number | null;
    unidad: string | null;
    disponible_stock: number | null;
  }> = [];

  if (data.use_ai && data.mensaje_original) {
    const groqResult = await parsePedidoFromText(data.mensaje_original);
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
  } else if (data.items && data.items.length > 0) {
    items = data.items.map((item) => {
      const producto = item.codigo_articulo ? buscarProducto(item.codigo_articulo) : null;
      return {
        codigo_articulo: item.codigo_articulo ?? null,
        descripcion: item.descripcion,
        cantidad_solicitada: item.cantidad_solicitada,
        precio_unitario: item.precio_unitario ?? producto?.precio ?? null,
        unidad: item.unidad ?? producto?.unidad ?? null,
        disponible_stock: producto != null ? (producto.stock > 0 ? 1 : 0) : null,
      };
    });
  }

  if (items.length === 0) {
    throw new Error('El pedido debe tener al menos un item');
  }

  const id = await createPedido({
    origen: data.origen,
    cliente_nombre: data.cliente_nombre,
    cliente_telefono: data.cliente_telefono,
    ml_orden_id: data.ml_orden_id ?? null,
    mensaje_original: data.mensaje_original,
    notas: data.notas ?? null,
    items,
  });

  revalidateAll();
  return { id };
}
