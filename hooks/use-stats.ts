'use client';

import useSWR from 'swr';
import type { Stats } from '@/lib/types';

const fetcher = async <T>(url: string): Promise<T> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Network error');
  return r.json() as Promise<T>;
};

export function useStats() {
  return useSWR<Stats>(
    '/api/pedidos/stats',
    (url: string) => fetcher<Stats>(url),
    { refreshInterval: 5000 }
  );
}
