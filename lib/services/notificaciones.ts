import type { Pedido, PedidoItem } from '../types';
import { formatCurrency } from '../utils';

export function generarMensajeConfirmacion(
  pedido: Pedido,
  items: PedidoItem[]
): string {
  const lineas: string[] = [];
  lineas.push(`Hola ${pedido.cliente_nombre ?? 'cliente'},`);
  lineas.push('');
  lineas.push('Tu pedido en *MVC Equipamientos* está *listo para despacho*:');
  lineas.push('');

  for (const item of items) {
    const cant = item.cantidad_confirmada ?? item.cantidad_solicitada;
    const precio = item.precio_unitario != null ? ` — ${formatCurrency(item.precio_unitario * cant)}` : '';
    const codigo = item.codigo_articulo ? ` (${item.codigo_articulo})` : '';
    lineas.push(`• ${item.descripcion}${codigo} × ${cant}${precio}`);
  }

  lineas.push('');
  if (pedido.erp_pedido_id) {
    lineas.push(`*N° Pedido:* ${pedido.erp_pedido_id}`);
    lineas.push('');
  }
  lineas.push('Coordinamos la entrega a la brevedad. ¿Confirmás la dirección?');
  lineas.push('');
  lineas.push('_MVC Equipamientos — Montevideo_');

  return lineas.join('\n');
}
