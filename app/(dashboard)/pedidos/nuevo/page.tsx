import { NuevoForm } from '@/components/pedidos/nuevo-form';
import Link from 'next/link';

export const metadata = {
  title: 'Nuevo Pedido — MVC',
};

export default function NuevoPage() {
  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/pedidos/listado"
          className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          ← Volver
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Nuevo Pedido</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Ingresá los datos del pedido manualmente o usá IA para parsear el mensaje
          </p>
        </div>
      </div>
      <NuevoForm />
    </div>
  );
}
