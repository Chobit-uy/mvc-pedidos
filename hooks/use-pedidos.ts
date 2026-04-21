'use client';

import useSWR from 'swr';
import type { PedidoConResumen, PedidoDetalle } from '@/lib/types';

type PedidosResponse = { pedidos: PedidoConResumen[] };

const fetcher = async <T>(url: string): Promise<T> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Network error');
  return r.json() as Promise<T>;
};

export function usePedidos(params?: Record<string, string>) {
  const qs = params ? '?' + new URLSearchParams(params).toString() : '';
  return useSWR<PedidosResponse>(
    `/api/pedidos${qs}`,
    (url: string) => fetcher<PedidosResponse>(url),
    { refreshInterval: 5000 }
  );
}

export function usePedidoDetalle(id: number | null) {
  return useSWR<PedidoDetalle>(
    id != null ? `/api/pedidos/${id}` : null,
    (url: string) => fetcher<PedidoDetalle>(url),
    { refreshInterval: 0 }
  );
}
