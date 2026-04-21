'use client';

import { useState, useTransition } from 'react';
import { usePedidos } from '@/hooks/use-pedidos';
import { EstadoBadge, OrigenBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { formatTimeAgo, formatDate } from '@/lib/utils';
import { facturarPedido } from '@/actions/pedidos';
import type { PedidoConResumen } from '@/lib/types';

function FacturaRow({ pedido, onMutate }: { pedido: PedidoConResumen; onMutate: () => void }) {
  const [erpId, setErpId] = useState('');
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');

  function handleFacturar() {
    if (!erpId.trim()) {
      setError('Ingresá el N° de pedido ERP');
      return;
    }
    setError('');
    startTransition(async () => {
      await facturarPedido(pedido.id, erpId.trim());
      onMutate();
    });
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {pedido.cliente_nombre || '—'}
            </span>
            <OrigenBadge origen={pedido.origen} />
            <EstadoBadge estado={pedido.estado} />
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            #{pedido.id} · {formatDate(pedido.created_at)} · {formatTimeAgo(pedido.updated_at)}
          </div>
          {pedido.items_resumen && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 line-clamp-2">
              {pedido.items_resumen}
            </p>
          )}
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {pedido.total_items} ítem(s)
            {pedido.cliente_telefono && (
              <span className="ml-3">
                Tel: {pedido.cliente_telefono}
              </span>
            )}
          </div>
        </div>

        {/* ERP input */}
        <div className="flex flex-col gap-2 sm:w-56 shrink-0">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="N° ERP (ej: FAC-2024-0250)"
              value={erpId}
              onChange={(e) => setErpId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleFacturar()}
              className="flex-1 text-sm px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-mvc-blue"
            />
            <Button
              size="sm"
              variant="success"
              loading={isPending}
              onClick={handleFacturar}
            >
              ✓
            </Button>
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
      </div>
    </div>
  );
}

export function FacturacionView() {
  const { data, isLoading, mutate } = usePedidos({ estado: 'listo' });
  const pedidos: PedidoConResumen[] = data?.pedidos ?? [];

  return (
    <div className="space-y-6">
      {/* Triple-contact banner */}
      <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
        <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-1 flex items-center gap-2">
          <span>ℹ</span> Triple contacto con el cliente
        </h3>
        <ol className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-decimal list-inside">
          <li>Confirmá disponibilidad del producto con el encargado de depósito</li>
          <li>Ingresá el número de pedido en el sistema ERP (Softland / PSIG)</li>
          <li>Enviá mensaje de confirmación al cliente por WhatsApp</li>
        </ol>
      </div>

      {/* Live indicator */}
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
        </span>
        <span>Actualización en vivo cada 5s · {pedidos.length} pedido(s) listos para facturar</span>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : pedidos.length === 0 ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-600">
          <div className="text-5xl mb-3">🎉</div>
          <p className="font-medium">No hay pedidos listos para facturar</p>
          <p className="text-sm mt-1">Los pedidos aparecerán aquí cuando el depósito los marque como listos</p>
        </div>
      ) : (
        <div className="space-y-3">
          {pedidos.map((pedido) => (
            <FacturaRow
              key={pedido.id}
              pedido={pedido}
              onMutate={() => void mutate()}
            />
          ))}
        </div>
      )}
    </div>
  );
}
