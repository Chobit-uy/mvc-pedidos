'use client';

import { useState, useTransition } from 'react';
import { EstadoBadge, OrigenBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatTimeAgo } from '@/lib/utils';
import { changeEstado, marcarRequiereRevision } from '@/actions/pedidos';
import type { PedidoConResumen, EstadoPedido } from '@/lib/types';

interface OrderCardProps {
  pedido: PedidoConResumen;
  onMutate?: () => void;
}

export function OrderCard({ pedido, onMutate }: OrderCardProps) {
  const [isPending, startTransition] = useTransition();
  const [expanded, setExpanded] = useState(false);

  function handleChangeEstado(estado: EstadoPedido) {
    startTransition(async () => {
      await changeEstado(pedido.id, estado);
      onMutate?.();
    });
  }

  function handleProblema() {
    startTransition(async () => {
      await marcarRequiereRevision(pedido.id, 'Problema reportado desde depósito');
      onMutate?.();
    });
  }

  const hasStockIssue = pedido.items_sin_stock > 0;
  const isRevision = pedido.estado === 'requiere_revision';

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border transition-all ${
        isRevision
          ? 'border-red-400 dark:border-red-600'
          : hasStockIssue
          ? 'border-orange-300 dark:border-orange-700'
          : 'border-gray-200 dark:border-gray-700'
      }`}
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                {pedido.cliente_nombre || '—'}
              </span>
              <OrigenBadge origen={pedido.origen} />
            </div>
            <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              #{pedido.id} · {formatTimeAgo(pedido.created_at)}
            </div>
          </div>
          {isRevision && (
            <span className="text-red-500 text-sm font-bold shrink-0">⚠</span>
          )}
        </div>

        {/* Items preview */}
        {pedido.items_resumen && (
          <div className="text-xs text-gray-600 dark:text-gray-400 mb-2 leading-relaxed">
            <button
              className="text-left hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded
                ? pedido.items_resumen
                : pedido.items_resumen.length > 80
                ? pedido.items_resumen.slice(0, 80) + '…'
                : pedido.items_resumen}
              {pedido.items_resumen.length > 80 && (
                <span className="ml-1 text-mvc-blue">
                  {expanded ? '▲ menos' : '▼ más'}
                </span>
              )}
            </button>
          </div>
        )}

        {/* Stock warning */}
        {hasStockIssue && !isRevision && (
          <div className="flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400 mb-2">
            <span>⚠</span>
            <span>{pedido.items_sin_stock} ítem(s) sin stock</span>
          </div>
        )}

        {/* Items count */}
        <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-3">
          <span>{pedido.total_items} ítem(s)</span>
          {pedido.cliente_telefono && (
            <a
              href={`https://wa.me/${pedido.cliente_telefono.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-600 hover:text-green-700 dark:text-green-400 flex items-center gap-0.5"
            >
              <span>WA</span>
            </a>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2">
          {pedido.estado === 'recibido' && (
            <>
              <Button
                size="sm"
                variant="primary"
                loading={isPending}
                onClick={() => handleChangeEstado('en_preparacion')}
              >
                ▶ Preparar
              </Button>
              <Button
                size="sm"
                variant="warning"
                loading={isPending}
                onClick={handleProblema}
              >
                ⚠ Problema
              </Button>
            </>
          )}
          {pedido.estado === 'en_preparacion' && (
            <>
              <Button
                size="sm"
                variant="success"
                loading={isPending}
                onClick={() => handleChangeEstado('listo')}
              >
                ✓ Listo
              </Button>
              <Button
                size="sm"
                variant="warning"
                loading={isPending}
                onClick={handleProblema}
              >
                ⚠ Problema
              </Button>
            </>
          )}
          {pedido.estado === 'listo' && (
            <Button
              size="sm"
              variant="secondary"
              loading={isPending}
              onClick={() => handleChangeEstado('recibido')}
            >
              ← Devolver
            </Button>
          )}
          {pedido.estado === 'requiere_revision' && (
            <Button
              size="sm"
              variant="primary"
              loading={isPending}
              onClick={() => handleChangeEstado('recibido')}
            >
              ↩ Volver a recibido
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
