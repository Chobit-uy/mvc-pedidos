import type { EstadoPedido, OrigenPedido } from './types';

export const ESTADOS_VALIDOS: EstadoPedido[] = [
  'recibido',
  'en_preparacion',
  'listo',
  'facturado',
  'en_ruta',
  'entregado',
  'despachado',
  'cancelado',
  'requiere_revision',
];

export const ORIGENES_VALIDOS: OrigenPedido[] = [
  'whatsapp_directo',
  'mercadolibre',
  'manual',
];

export const ESTADO_LABELS: Record<EstadoPedido, string> = {
  recibido: 'Recibido',
  en_preparacion: 'En Preparación',
  listo: 'Listo',
  facturado: 'Facturado',
  en_ruta: 'En Ruta',
  entregado: 'Entregado',
  despachado: 'Despachado',
  cancelado: 'Cancelado',
  requiere_revision: 'Requiere Revisión',
};

export const ORIGEN_LABELS: Record<OrigenPedido, string> = {
  whatsapp_directo: 'WhatsApp',
  mercadolibre: 'MercadoLibre',
  manual: 'Manual',
};

export const ESTADO_COLORS: Record<EstadoPedido, string> = {
  recibido: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  en_preparacion: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  listo: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  facturado: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  en_ruta: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  entregado: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  despachado: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300',
  cancelado: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  requiere_revision: 'bg-red-200 text-red-900 dark:bg-red-900/50 dark:text-red-200',
};

export const ORIGEN_COLORS: Record<OrigenPedido, string> = {
  whatsapp_directo: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  mercadolibre: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  manual: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

// Zonas de Montevideo para logística
export const ZONAS_MONTEVIDEO: Record<string, string[]> = {
  Norte: ['pocitos', 'punta carretas', 'buceo', 'parque rodó', 'parque rodo', 'villa dolores'],
  Este: ['malvín', 'malvin', 'parque batlle', 'carrasco', 'punta gorda', 'barra'],
  Sur: ['ciudad vieja', 'centro', 'barrio sur', 'palermo', 'cordón', 'cordon'],
  Oeste: ['sayago', 'maroñas', 'maronas', 'peñarol', 'penarol', 'brazo oriental', 'colón', 'colon'],
  Interior: ['las piedras', 'canelones', 'pando', 'ruta', 'km ', 'tacuarembó', 'tacuarembo', 'colonia', 'rivera'],
};

export const WORKFLOW_STEPS = [
  { estado: 'recibido', label: 'Recibido', role: 'Depósito' },
  { estado: 'en_preparacion', label: 'Preparación', role: 'Depósito' },
  { estado: 'listo', label: 'Listo', role: 'Depósito' },
  { estado: 'facturado', label: 'Facturado', role: 'Facturación' },
  { estado: 'en_ruta', label: 'En Ruta', role: 'Logística' },
  { estado: 'entregado', label: 'Entregado', role: 'Logística' },
] as const;
