'use client';

import { usePedidos } from '@/hooks/use-pedidos';
import { useStats } from '@/hooks/use-stats';
import { OrderCard } from './order-card';
import { StatCard } from '@/components/ui/stat-card';
import { Spinner } from '@/components/ui/spinner';
import type { PedidoConResumen } from '@/lib/types';

const COLUMNS = [
  {
    estado: 'recibido',
    label: 'Recibidos',
    headerColor: 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800',
    titleColor: 'text-blue-700 dark:text-blue-300',
    countColor: 'bg-blue-600 text-white',
  },
  {
    estado: 'en_preparacion',
    label: 'En Preparación',
    headerColor: 'bg-yellow-50 dark:bg-yellow-950/50 border-yellow-200 dark:border-yellow-800',
    titleColor: 'text-yellow-700 dark:text-yellow-300',
    countColor: 'bg-yellow-500 text-white',
  },
  {
    estado: 'listo',
    label: 'Listos',
    headerColor: 'bg-green-50 dark:bg-green-950/50 border-green-200 dark:border-green-800',
    titleColor: 'text-green-700 dark:text-green-300',
    countColor: 'bg-green-600 text-white',
  },
] as const;

export function KanbanBoard() {
  const { data: statsData } = useStats();
  const { data: pedidosData, isLoading, mutate } = usePedidos();

  const stats = statsData?.stats ?? {};
  const pedidos: PedidoConResumen[] = pedidosData?.pedidos ?? [];

  function getPedidosByEstado(estado: string) {
    return pedidos.filter((p) => p.estado === estado);
  }

  return (
    <div className="space-y-6">
      {/* Live indicator */}
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
        </span>
        <span>Actualización en vivo cada 5s</span>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Recibidos" value={stats.recibido ?? 0} icon="📥" />
        <StatCard label="Preparando" value={stats.en_preparacion ?? 0} icon="🔧" />
        <StatCard label="Listos" value={stats.listo ?? 0} icon="✅" />
        <StatCard
          label="Revisión"
          value={stats.requiere_revision ?? 0}
          icon="⚠️"
          color={(stats.requiere_revision ?? 0) > 0 ? 'bg-red-50 dark:bg-red-950/30 border-red-200' : undefined}
        />
        <StatCard label="Facturados" value={stats.facturado ?? 0} icon="🧾" />
        <StatCard label="En ruta" value={stats.en_ruta ?? 0} icon="🚚" />
      </div>

      {/* Kanban columns */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COLUMNS.map((col) => {
            const colPedidos = getPedidosByEstado(col.estado);
            return (
              <div key={col.estado} className="flex flex-col gap-3">
                {/* Column header */}
                <div
                  className={`flex items-center justify-between px-4 py-2.5 rounded-xl border ${col.headerColor}`}
                >
                  <span className={`font-semibold text-sm ${col.titleColor}`}>
                    {col.label}
                  </span>
                  <span
                    className={`${col.countColor} text-xs font-bold px-2 py-0.5 rounded-full min-w-[24px] text-center`}
                  >
                    {colPedidos.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-3">
                  {colPedidos.length === 0 ? (
                    <div className="text-center py-8 text-sm text-gray-400 dark:text-gray-600 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
                      Sin pedidos
                    </div>
                  ) : (
                    colPedidos.map((pedido) => (
                      <OrderCard
                        key={pedido.id}
                        pedido={pedido}
                        onMutate={() => void mutate()}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Requiere revision section */}
      {(stats.requiere_revision ?? 0) > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-3 flex items-center gap-2">
            <span>⚠</span> Requieren Revisión ({stats.requiere_revision})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {getPedidosByEstado('requiere_revision').map((pedido) => (
              <OrderCard
                key={pedido.id}
                pedido={pedido}
                onMutate={() => void mutate()}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
