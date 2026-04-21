import { KanbanBoard } from '@/components/deposito/kanban-board';

export const metadata = {
  title: 'Depósito — MVC Pedidos',
};

export default function DepositoPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Depósito</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Gestión de pedidos en preparación
        </p>
      </div>
      <KanbanBoard />
    </div>
  );
}
