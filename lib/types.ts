export type EstadoPedido =
  | 'recibido'
  | 'en_preparacion'
  | 'listo'
  | 'facturado'
  | 'en_ruta'
  | 'entregado'
  | 'despachado'
  | 'cancelado'
  | 'requiere_revision';

export type OrigenPedido = 'whatsapp_directo' | 'mercadolibre' | 'manual';

export interface Pedido {
  id: number;
  origen: OrigenPedido;
  cliente_nombre: string;
  cliente_telefono: string;
  ml_orden_id: string | null;
  mensaje_original: string;
  notas: string | null;
  estado: EstadoPedido;
  erp_pedido_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface PedidoItem {
  id: number;
  pedido_id: number;
  codigo_articulo: string | null;
  descripcion: string;
  cantidad_solicitada: number;
  cantidad_confirmada: number | null;
  precio_unitario: number | null;
  unidad: string | null;
  disponible_stock: number | null;
}

export interface PedidoEvento {
  id: number;
  pedido_id: number;
  tipo: string;
  descripcion: string | null;
  usuario: string;
  created_at: string;
}

export interface PedidoConResumen extends Pedido {
  total_items: number;
  items_sin_stock: number;
  items_resumen: string | null;
}

export interface PedidoDetalle {
  pedido: Pedido;
  items: PedidoItem[];
  eventos: PedidoEvento[];
}

export interface Stats {
  stats: Record<string, number>;
  last_updated: string | null;
}

export interface GroqParsedItem {
  descripcion: string;
  cantidad: number;
  codigo_articulo?: string;
  unidad?: string;
  precio_unitario?: number;
}

export interface GroqParseResult {
  cliente_nombre?: string;
  cliente_telefono?: string;
  notas?: string;
  items: GroqParsedItem[];
}
