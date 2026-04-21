'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { createPedidoAction } from '@/actions/pedidos';
import type { OrigenPedido } from '@/lib/types';

interface ItemRow {
  descripcion: string;
  cantidad_solicitada: number;
  codigo_articulo: string;
  precio_unitario: string;
  unidad: string;
}

const DEFAULT_ITEM: ItemRow = {
  descripcion: '',
  cantidad_solicitada: 1,
  codigo_articulo: '',
  precio_unitario: '',
  unidad: 'unidad',
};

export function NuevoForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [useAI, setUseAI] = useState(false);

  const [form, setForm] = useState({
    origen: 'manual' as OrigenPedido,
    cliente_nombre: '',
    cliente_telefono: '',
    mensaje_original: '',
    notas: '',
  });

  const [items, setItems] = useState<ItemRow[]>([{ ...DEFAULT_ITEM }]);

  function updateForm(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateItem(idx: number, field: keyof ItemRow, value: string | number) {
    setItems((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  }

  function addItem() {
    setItems((prev) => [...prev, { ...DEFAULT_ITEM }]);
  }

  function removeItem(idx: number) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.cliente_nombre.trim()) {
      setError('Nombre del cliente es requerido');
      return;
    }
    if (!form.cliente_telefono.trim()) {
      setError('Teléfono del cliente es requerido');
      return;
    }
    if (!form.mensaje_original.trim()) {
      setError('El mensaje / descripción del pedido es requerido');
      return;
    }

    if (!useAI) {
      const validItems = items.filter((i) => i.descripcion.trim());
      if (validItems.length === 0) {
        setError('Agregá al menos un ítem al pedido');
        return;
      }
    }

    startTransition(async () => {
      try {
        const validItems = items
          .filter((i) => i.descripcion.trim())
          .map((i) => ({
            descripcion: i.descripcion.trim(),
            cantidad_solicitada: Number(i.cantidad_solicitada),
            codigo_articulo: i.codigo_articulo.trim() || undefined,
            precio_unitario: i.precio_unitario ? Number(i.precio_unitario) : undefined,
            unidad: i.unidad.trim() || undefined,
          }));

        const result = await createPedidoAction({
          origen: form.origen,
          cliente_nombre: form.cliente_nombre.trim(),
          cliente_telefono: form.cliente_telefono.trim(),
          mensaje_original: form.mensaje_original.trim(),
          notas: form.notas.trim() || undefined,
          use_ai: useAI,
          items: useAI ? [] : validItems,
        });

        router.push(`/pedidos/listado`);
        console.log('Pedido creado:', result.id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al crear pedido');
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      {/* Client info */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
        <h2 className="font-semibold text-gray-800 dark:text-gray-200 mb-4">Datos del cliente</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Origen *
            </label>
            <select
              value={form.origen}
              onChange={(e) => updateForm('origen', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-mvc-blue"
            >
              <option value="manual">Manual</option>
              <option value="whatsapp_directo">WhatsApp Directo</option>
              <option value="mercadolibre">MercadoLibre</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Nombre del cliente *
            </label>
            <input
              type="text"
              value={form.cliente_nombre}
              onChange={(e) => updateForm('cliente_nombre', e.target.value)}
              placeholder="Ej: Ferretería El Clavo"
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-mvc-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Teléfono *
            </label>
            <input
              type="text"
              value={form.cliente_telefono}
              onChange={(e) => updateForm('cliente_telefono', e.target.value)}
              placeholder="+598 9X XXX XXX"
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-mvc-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Notas / Dirección
            </label>
            <input
              type="text"
              value={form.notas}
              onChange={(e) => updateForm('notas', e.target.value)}
              placeholder="Dirección de entrega, instrucciones..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-mvc-blue"
            />
          </div>
        </div>
      </div>

      {/* Message */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
        <h2 className="font-semibold text-gray-800 dark:text-gray-200 mb-4">Mensaje del pedido</h2>

        <div className="mb-3">
          <textarea
            value={form.mensaje_original}
            onChange={(e) => updateForm('mensaje_original', e.target.value)}
            placeholder="Pegá el mensaje de WhatsApp o describí el pedido..."
            rows={4}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-mvc-blue resize-none"
          />
        </div>

        {/* AI toggle */}
        <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
          <div
            className={`relative w-10 h-5 rounded-full transition-colors ${useAI ? 'bg-mvc-blue' : 'bg-gray-300 dark:bg-gray-600'}`}
            onClick={() => setUseAI(!useAI)}
          >
            <div
              className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${useAI ? 'translate-x-5' : ''}`}
            />
          </div>
          <span className="text-gray-700 dark:text-gray-300">
            Parsear ítems automáticamente con IA (Groq)
          </span>
        </label>
        {useAI && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            La IA extraerá los productos y cantidades del mensaje. Los ítems manuales serán ignorados.
          </p>
        )}
      </div>

      {/* Items */}
      {!useAI && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800 dark:text-gray-200">Ítems del pedido</h2>
            <Button type="button" variant="secondary" size="sm" onClick={addItem}>
              + Agregar ítem
            </Button>
          </div>

          <div className="space-y-3">
            {items.map((item, idx) => (
              <div key={idx} className="flex flex-wrap gap-2 items-start border border-gray-100 dark:border-gray-700 rounded-lg p-3">
                <div className="flex-1 min-w-[160px]">
                  <label className="block text-xs text-gray-500 mb-1">Descripción *</label>
                  <input
                    type="text"
                    value={item.descripcion}
                    onChange={(e) => updateItem(idx, 'descripcion', e.target.value)}
                    placeholder="Ej: Taladro percutor 800W"
                    className="w-full px-2.5 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-mvc-blue"
                  />
                </div>
                <div className="w-20">
                  <label className="block text-xs text-gray-500 mb-1">Cantidad</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.cantidad_solicitada}
                    onChange={(e) => updateItem(idx, 'cantidad_solicitada', Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-mvc-blue"
                  />
                </div>
                <div className="w-28">
                  <label className="block text-xs text-gray-500 mb-1">Código EQP</label>
                  <input
                    type="text"
                    value={item.codigo_articulo}
                    onChange={(e) => updateItem(idx, 'codigo_articulo', e.target.value)}
                    placeholder="EQP-001"
                    className="w-full px-2.5 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-mvc-blue"
                  />
                </div>
                <div className="w-28">
                  <label className="block text-xs text-gray-500 mb-1">Precio unit.</label>
                  <input
                    type="number"
                    min="0"
                    value={item.precio_unitario}
                    onChange={(e) => updateItem(idx, 'precio_unitario', e.target.value)}
                    placeholder="0"
                    className="w-full px-2.5 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-mvc-blue"
                  />
                </div>
                <div className="w-24">
                  <label className="block text-xs text-gray-500 mb-1">Unidad</label>
                  <input
                    type="text"
                    value={item.unidad}
                    onChange={(e) => updateItem(idx, 'unidad', e.target.value)}
                    placeholder="unidad"
                    className="w-full px-2.5 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-mvc-blue"
                  />
                </div>
                {items.length > 1 && (
                  <div className="flex items-end pb-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(idx)}
                      className="text-red-500 hover:text-red-700"
                    >
                      ✕
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-3 text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Submit */}
      <div className="flex gap-3">
        <Button type="submit" variant="primary" size="md" loading={isPending}>
          {useAI ? '✨ Crear con IA' : 'Crear pedido'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={() => router.push('/pedidos/listado')}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
