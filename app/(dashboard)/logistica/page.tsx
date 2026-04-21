import { LogisticaView } from '@/components/logistica/logistica-view';

export const metadata = {
  title: 'Logística — MVC Pedidos',
};

export default function LogisticaPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Logística</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Coordinación de entregas por zona
        </p>
      </div>
      <LogisticaView />
    </div>
  );
}
