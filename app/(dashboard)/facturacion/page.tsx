import { FacturacionView } from '@/components/facturacion/facturacion-view';

export const metadata = {
  title: 'Facturación — MVC Pedidos',
};

export default function FacturacionPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Facturación</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Pedidos listos para facturar en el ERP
        </p>
      </div>
      <FacturacionView />
    </div>
  );
}
