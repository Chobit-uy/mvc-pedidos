'use client';

import { useState, useTransition } from 'react';
import { usePedidos } from '@/hooks/use-pedidos';
import { EstadoBadge, OrigenBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { formatDate, zoneFromAddress } from '@/lib/utils';
import { marcarEnRuta, marcarEntregado } from '@/actions/pedidos';
import type { PedidoConResumen } from '@/lib/types';

const ZONE_COLORS: Record<string, string> = {
  Norte: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  Este: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  Sur: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  Oeste: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  Interior: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  'Sin zona': 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

function PedidoLogisticaCard({
  pedido,
  onMutate,
}: {
  pedido: PedidoConResumen;
  onMutate: () => void;
}) {
  const [cadete, setCadete] = useState('');
  const [isPending, startTransition] = useTransition();
  const zona = zoneFromAddress(pedido.notas ?? pedido.cliente_nombre);
  const zoneColor = ZONE_COLORS[zona] ?? ZONE_COLORS['Sin zona'];

  function handleDespachar() {
    startTransition(async () => {
      await marcarEnRuta(pedido.id, cadete || undefined);
      onMutate();
    });
  }

  function handleEntregado() {
    startTransition(async () => {
      await marcarEntregado(pedido.id);
      onMutate();
    });
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
      <div className="flex flex-wrap items-start gap-3">
        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {pedido.cliente_nombre || '—'}
            </span>
            <OrigenBadge origen={pedido.origen} />
            <EstadoBadge estado={pedido.estado} />
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${zoneColor}`}>
              {zona}
            </span>
          </div>

          <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            #{pedido.id} · ERP: {pedido.erp_pedido_id ?? '—'} · {formatDate(pedido.created_at)}
          </div>

          {pedido.notas && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 flex items-start gap-1">
              <span className="shrink-0">📍</span>
              <span>{pedido.notas}</span>
            </p>
          )}

          {pedido.items_resumen && (
            <p className="text-xs text-gray-500 dark:text-gray-500 line-clamp-1">
              {pedido.items_resumen}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 shrink-0">
          {pedido.estado === 'facturado' && (
            <>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Cadete (opcional)"
                  value={cadete}
                  onChange={(e) => setCadete(e.target.value)}
                  className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 w-36 focus:outline-none focus:ring-2 focus:ring-mvc-blue"
                />
                <Button
                  size="sm"
                  variant="warning"
                  loading={isPending}
                  onClick={handleDespachar}
                >
                  🚚 Despachar
                </Button>
              </div>
            </>
          )}
          {pedido.estado === 'en_ruta' && (
            <Button
              size="sm"
              variant="success"
              loading={isPending}
              onClick={handleEntregado}
            >
              ✓ Entregado
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function LogisticaView() {
  const { data: facturadoData, isLoading: loadingFacturado, mutate: mutateFacturado } = usePedidos({ estado: 'facturado' });
  const { data: enRutaData, isLoading: loadingEnRuta, mutate: mutateEnRuta } = usePedidos({ estado: 'en_ruta' });

  const facturados: PedidoConResumen[] = facturadoData?.pedidos ?? [];
  const enRuta: PedidoConResumen[] = enRutaData?.pedidos ?? [];

  const isLoading = loadingFacturado || loadingEnRuta;

  // Group facturados by zone
  const byZone: Record<string, PedidoConResumen[]> = {};
  for (const p of facturados) {
    const zona = zoneFromAddress(p.notas ?? p.cliente_nombre);
    if (!byZone[zona]) byZone[zona] = [];
    byZone[zona].push(p);
  }

  function handleMutate() {
    void mutateFacturado();
    void mutateEnRuta();
  }

  return (
    <div className="space-y-6">
      {/* Live indicator */}
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
        </span>
        <span>
          {facturados.length} para despachar · {enRuta.length} en ruta
        </span>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          {/* Facturados grouped by zone */}
          {facturados.length > 0 && (
            <section>
              <h2 className="text-base font-bold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
                <span>🗺</span> Para despachar — por zona
              </h2>
              {Object.entries(byZone).map(([zona, pedidos]) => (
                <div key={zona} className="mb-5">
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2 flex items-center gap-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${ZONE_COLORS[zona] ?? ZONE_COLORS['Sin zona']}`}>
                      {zona}
                    </span>
                    <span>({pedidos.length})</span>
                  </h3>
                  <div className="space-y-3">
                    {pedidos.map((p) => (
                      <PedidoLogisticaCard
                        key={p.id}
                        pedido={p}
                        onMutate={handleMutate}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* En ruta */}
          {enRuta.length > 0 && (
            <section>
              <h2 className="text-base font-bold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
                <span>🚚</span> En ruta ({enRuta.length})
              </h2>
              <div className="space-y-3">
                {enRuta.map((p) => (
                  <PedidoLogisticaCard
                    key={p.id}
                    pedido={p}
                    onMutate={handleMutate}
                  />
                ))}
              </div>
            </section>
          )}

          {facturados.length === 0 && enRuta.length === 0 && (
            <div className="text-center py-16 text-gray-400 dark:text-gray-600">
              <div className="text-5xl mb-3">📦</div>
              <p className="font-medium">Sin pedidos para despachar</p>
              <p className="text-sm mt-1">Los pedidos facturados aparecerán aquí para coordinar la entrega</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
