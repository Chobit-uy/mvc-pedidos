import { ListadoView } from '@/components/pedidos/listado-view';
import Link from 'next/link';

export const metadata = {
  title: 'Listado de Pedidos — MVC',
};

export default function ListadoPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Pedidos</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Historial completo de pedidos
          </p>
        </div>
        <Link
          href="/pedidos/nuevo"
          className="inline-flex items-center gap-2 px-4 py-2 bg-mvc-blue hover:bg-mvc-blue-dark text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
        >
          + Nuevo pedido
        </Link>
      </div>
      <ListadoView />
    </div>
  );
}
