'use client';

import { useState } from 'react';
import { usePedidos } from '@/hooks/use-pedidos';
import { EstadoBadge, OrigenBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Modal } from '@/components/ui/modal';
import { formatDate, formatTimeAgo } from '@/lib/utils';
import { ESTADOS_VALIDOS, ORIGENES_VALIDOS, ESTADO_LABELS, ORIGEN_LABELS } from '@/lib/constants';
import type { PedidoConResumen, EstadoPedido, OrigenPedido, PedidoDetalle } from '@/lib/types';

function PedidoDetailModal({ id, onClose }: { id: number; onClose: () => void }) {
  const [detail, setDetail] = useState<PedidoDetalle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch detail on mount
  useState(() => {
    fetch(`/api/pedidos/${id}`)
      .then((r) => r.json())
      .then((data: PedidoDetalle) => {
        setDetail(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Error cargando detalle');
        setLoading(false);
      });
  });

  return (
    <Modal open onClose={onClose} title={`Pedido #${id}`} maxWidth="max-w-3xl">
      {loading ? (
        <div className="flex justify-center py-8">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <p className="text-red-500 text-center py-8">{error}</p>
      ) : detail ? (
        <div className="space-y-6">
          {/* Pedido info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500 dark:text-gray-400 block text-xs uppercase tracking-wide mb-1">Cliente</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">{detail.pedido.cliente_nombre || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400 block text-xs uppercase tracking-wide mb-1">Teléfono</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">{detail.pedido.cliente_telefono || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400 block text-xs uppercase tracking-wide mb-1">Estado</span>
              <EstadoBadge estado={detail.pedido.estado} />
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400 block text-xs uppercase tracking-wide mb-1">Origen</span>
              <OrigenBadge origen={detail.pedido.origen} />
            </div>
            {detail.pedido.erp_pedido_id && (
              <div>
                <span className="text-gray-500 dark:text-gray-400 block text-xs uppercase tracking-wide mb-1">ERP</span>
                <span className="font-mono text-sm text-gray-900 dark:text-gray-100">{detail.pedido.erp_pedido_id}</span>
              </div>
            )}
            {detail.pedido.ml_orden_id && (
              <div>
                <span className="text-gray-500 dark:text-gray-400 block text-xs uppercase tracking-wide mb-1">ML Orden</span>
                <span className="font-mono text-sm text-gray-900 dark:text-gray-100">#{detail.pedido.ml_orden_id}</span>
              </div>
            )}
            <div className="col-span-2">
              <span className="text-gray-500 dark:text-gray-400 block text-xs uppercase tracking-wide mb-1">Creado</span>
              <span className="text-gray-900 dark:text-gray-100">{formatDate(detail.pedido.created_at)}</span>
            </div>
            {detail.pedido.notas && (
              <div className="col-span-2">
                <span className="text-gray-500 dark:text-gray-400 block text-xs uppercase tracking-wide mb-1">Notas</span>
                <p className="text-gray-900 dark:text-gray-100 text-sm">{detail.pedido.notas}</p>
              </div>
            )}
          </div>

          {/* Items */}
          {detail.items.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 text-sm">Items</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 text-xs text-gray-500 font-medium">Descripción</th>
                      <th className="text-right py-2 text-xs text-gray-500 font-medium">Cant.</th>
                      <th className="text-right py-2 text-xs text-gray-500 font-medium">Precio</th>
                      <th className="text-center py-2 text-xs text-gray-500 font-medium">Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.items.map((item) => (
                      <tr key={item.id} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-2 text-gray-900 dark:text-gray-100">
                          {item.descripcion}
                          {item.codigo_articulo && (
                            <span className="ml-1 text-xs text-gray-400">({item.codigo_articulo})</span>
                          )}
                        </td>
                        <td className="py-2 text-right text-gray-700 dark:text-gray-300">
                          {item.cantidad_solicitada} {item.unidad ?? ''}
                        </td>
                        <td className="py-2 text-right text-gray-700 dark:text-gray-300">
                          {item.precio_unitario != null ? `$${item.precio_unitario.toLocaleString('es-UY')}` : '—'}
                        </td>
                        <td className="py-2 text-center">
                          {item.disponible_stock === null ? '—' : item.disponible_stock > 0 ? (
                            <span className="text-green-600 dark:text-green-400">✓</span>
                          ) : (
                            <span className="text-red-500">✗</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Mensaje original */}
          {detail.pedido.mensaje_original && (
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 text-sm">Mensaje original</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900 rounded-lg p-3 whitespace-pre-wrap">
                {detail.pedido.mensaje_original}
              </p>
            </div>
          )}

          {/* Eventos */}
          {detail.eventos.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 text-sm">Historial</h3>
              <div className="space-y-2">
                {detail.eventos.map((ev) => (
                  <div key={ev.id} className="flex items-start gap-3 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-mvc-blue mt-1.5 shrink-0" />
                    <div>
                      <span className="text-gray-900 dark:text-gray-100 font-medium">{ev.tipo.replace(/_/g, ' ')}</span>
                      {ev.descripcion && (
                        <span className="text-gray-500 dark:text-gray-400 ml-1">— {ev.descripcion}</span>
                      )}
                      <div className="text-gray-400 dark:text-gray-600">
                        {formatTimeAgo(ev.created_at)} · {ev.usuario}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
}

export function ListadoView() {
  const [estadoFilter, setEstadoFilter] = useState('');
  const [origenFilter, setOrigenFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const params: Record<string, string> = {};
  if (estadoFilter) params.estado = estadoFilter;
  if (origenFilter) params.origen = origenFilter;

  const { data, isLoading } = usePedidos(Object.keys(params).length > 0 ? params : undefined);
  const allPedidos: PedidoConResumen[] = data?.pedidos ?? [];

  // Client-side search filter
  const pedidos = search.trim()
    ? allPedidos.filter(
        (p) =>
          p.cliente_nombre?.toLowerCase().includes(search.toLowerCase()) ||
          p.cliente_telefono?.includes(search) ||
          p.erp_pedido_id?.toLowerCase().includes(search.toLowerCase()) ||
          p.items_resumen?.toLowerCase().includes(search.toLowerCase()) ||
          String(p.id) === search.trim()
      )
    : allPedidos;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Buscar cliente, ERP, ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-mvc-blue w-full sm:w-64"
        />

        <select
          value={estadoFilter}
          onChange={(e) => setEstadoFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-mvc-blue"
        >
          <option value="">Todos los estados</option>
          {ESTADOS_VALIDOS.map((e) => (
            <option key={e} value={e}>{ESTADO_LABELS[e]}</option>
          ))}
        </select>

        <select
          value={origenFilter}
          onChange={(e) => setOrigenFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-mvc-blue"
        >
          <option value="">Todos los orígenes</option>
          {ORIGENES_VALIDOS.map((o) => (
            <option key={o} value={o}>{ORIGEN_LABELS[o]}</option>
          ))}
        </select>

        {(estadoFilter || origenFilter || search) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setEstadoFilter(''); setOrigenFilter(''); setSearch(''); }}
          >
            ✕ Limpiar
          </Button>
        )}
      </div>

      {/* Results count */}
      <div className="text-xs text-gray-500 dark:text-gray-400">
        {pedidos.length} pedido(s)
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : pedidos.length === 0 ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-600">
          <p className="font-medium">Sin pedidos</p>
          <p className="text-sm mt-1">Probá ajustando los filtros</p>
        </div>
      ) : (
        <div className="space-y-2">
          {pedidos.map((pedido) => (
            <div
              key={pedido.id}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 cursor-pointer hover:border-mvc-blue transition-colors shadow-sm"
              onClick={() => setSelectedId(pedido.id)}
            >
              <div className="flex flex-wrap items-center gap-3 justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-gray-400 font-mono">#{pedido.id}</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                    {pedido.cliente_nombre || '—'}
                  </span>
                  <OrigenBadge origen={pedido.origen} />
                  <EstadoBadge estado={pedido.estado} />
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                  <span>{pedido.total_items} ítem(s)</span>
                  {pedido.erp_pedido_id && (
                    <span className="font-mono">{pedido.erp_pedido_id}</span>
                  )}
                  <span>{formatTimeAgo(pedido.created_at)}</span>
                </div>
              </div>
              {pedido.items_resumen && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 line-clamp-1">
                  {pedido.items_resumen}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Detail modal */}
      {selectedId != null && (
        <PedidoDetailModal
          id={selectedId}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
