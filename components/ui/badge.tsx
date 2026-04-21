import { ESTADO_COLORS, ESTADO_LABELS, ORIGEN_COLORS, ORIGEN_LABELS } from '@/lib/constants';
import type { EstadoPedido, OrigenPedido } from '@/lib/types';

interface EstadoBadgeProps {
  estado: EstadoPedido;
  className?: string;
}

export function EstadoBadge({ estado, className = '' }: EstadoBadgeProps) {
  const colors = ESTADO_COLORS[estado] ?? 'bg-gray-100 text-gray-700';
  const label = ESTADO_LABELS[estado] ?? estado;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors} ${className}`}
    >
      {label}
    </span>
  );
}

interface OrigenBadgeProps {
  origen: OrigenPedido;
  className?: string;
}

export function OrigenBadge({ origen, className = '' }: OrigenBadgeProps) {
  const colors = ORIGEN_COLORS[origen] ?? 'bg-gray-100 text-gray-700';
  const label = ORIGEN_LABELS[origen] ?? origen;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors} ${className}`}
    >
      {label}
    </span>
  );
}
