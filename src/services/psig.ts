// Cliente ERP PSIG (ATG)
// NOTA: estructura de endpoints asumida, pendiente de confirmación con ATG.
// Todos los cambios al integrar el ERP real se hacen ÚNICAMENTE en este archivo.

import 'dotenv/config';

const MOCK_MODE = process.env.ERP_MOCK_MODE === 'true';
const BASE_URL = process.env.ERP_BASE_URL || '';
const API_KEY = process.env.ERP_API_KEY || '';

// --- Catálogo mock — MVC Equipamientos ---
const MOCK_ARTICULOS = [
  { codigo: 'EQP-001', descripcion: 'Andamio tubular frame 1.5m x 1m',        unidad_venta: 'set',   precio_lista: 4500.00,  activo: true },
  { codigo: 'EQP-002', descripcion: 'Escalera aluminio extensible 6m',         unidad_venta: 'unidad',precio_lista: 3200.00,  activo: true },
  { codigo: 'EQP-003', descripcion: 'Generador portátil 5.5kVA monofásico',    unidad_venta: 'unidad',precio_lista: 28000.00, activo: true },
  { codigo: 'EQP-004', descripcion: 'Compresor de aire 50L 2HP',               unidad_venta: 'unidad',precio_lista: 8500.00,  activo: true },
  { codigo: 'EQP-005', descripcion: 'Amoladora angular 4.5" 750W',             unidad_venta: 'unidad',precio_lista: 2800.00,  activo: true },
  { codigo: 'EQP-006', descripcion: 'Rotomartillo SDS+ 26mm 800W',             unidad_venta: 'unidad',precio_lista: 6200.00,  activo: true },
  { codigo: 'EQP-007', descripcion: 'Soldadora inversora MMA 200A',            unidad_venta: 'unidad',precio_lista: 12500.00, activo: true },
  { codigo: 'EQP-008', descripcion: 'Bomba centrífuga 1HP 1"',                 unidad_venta: 'unidad',precio_lista: 4800.00,  activo: true },
  { codigo: 'EQP-009', descripcion: 'Transpaleta hidráulica 2500kg',           unidad_venta: 'unidad',precio_lista: 9800.00,  activo: true },
  { codigo: 'EQP-010', descripcion: 'Casco de seguridad ANSI Z89',             unidad_venta: 'unidad',precio_lista: 320.00,   activo: true },
  { codigo: 'EQP-011', descripcion: 'Hidrolavadora 1500W 120 bar',             unidad_venta: 'unidad',precio_lista: 14200.00, activo: true },
  { codigo: 'EQP-012', descripcion: 'Motosierra de poda 45cm 2.8kW',          unidad_venta: 'unidad',precio_lista: 18500.00, activo: true },
  { codigo: 'EQP-013', descripcion: 'Sierra circular 7-1/4" 1400W',           unidad_venta: 'unidad',precio_lista: 5600.00,  activo: true },
  { codigo: 'EQP-014', descripcion: 'Taladro percutor 13mm 800W',              unidad_venta: 'unidad',precio_lista: 3400.00,  activo: true },
  { codigo: 'EQP-015', descripcion: 'Arnés de seguridad doble cola',           unidad_venta: 'unidad',precio_lista: 1850.00,  activo: true },
  { codigo: 'EQP-016', descripcion: 'Carretilla neumática 200kg',              unidad_venta: 'unidad',precio_lista: 2200.00,  activo: true },
  { codigo: 'EQP-017', descripcion: 'Nivel láser autonivelante 360°',          unidad_venta: 'unidad',precio_lista: 7800.00,  activo: true },
  { codigo: 'EQP-018', descripcion: 'Lijadora orbital 5" 300W',                unidad_venta: 'unidad',precio_lista: 2100.00,  activo: true },
  { codigo: 'EQP-019', descripcion: 'Compresor tornillo 10HP 500L/min',        unidad_venta: 'unidad',precio_lista: 85000.00, activo: true },
  { codigo: 'EQP-020', descripcion: 'Pulidora de piso 17" 1.5HP',             unidad_venta: 'unidad',precio_lista: 22500.00, activo: true },
];

const MOCK_STOCK: Record<string, number> = {
  'EQP-001': 18,
  'EQP-002': 12,
  'EQP-003': 4,
  'EQP-004': 7,
  'EQP-005': 25,
  'EQP-006': 9,
  'EQP-007': 5,
  'EQP-008': 11,
  'EQP-009': 3,
  'EQP-010': 0,   // quiebre intencional para demos
  'EQP-011': 6,
  'EQP-012': 8,
  'EQP-013': 14,
  'EQP-014': 20,
  'EQP-015': 0,   // quiebre intencional para demos
  'EQP-016': 30,
  'EQP-017': 3,
  'EQP-018': 22,
  'EQP-019': 1,
  'EQP-020': 2,
};

const MOCK_CLIENTES = [
  { id_cliente: 'CLI-001', razon_social: 'Juan Pérez',         rut: '12345678-9', telefono: '+59891234567', direccion: 'Av. Italia 1234, MVD',     condicion_pago: 'contado' },
  { id_cliente: 'CLI-002', razon_social: 'Ferretería García',  rut: '98765432-1', telefono: '+59899887766', direccion: 'Br. Artigas 567, MVD',     condicion_pago: 'credito_30' },
  { id_cliente: 'CLI-003', razon_social: 'Construcciones SRL', rut: '11223344-5', telefono: '+59895551234', direccion: 'Ruta 8 km 15, Montevideo', condicion_pago: 'credito_60' },
];

// --- Helper HTTP real ---
async function erpGet(path: string): Promise<any> {
  // TODO: validar con ATG — endpoint y autenticación real
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  });
  if (!res.ok) throw new Error(`ERP error ${res.status}: ${path}`);
  return res.json() as Promise<any>;
}

async function erpPost(path: string, body: any): Promise<any> {
  // TODO: validar con ATG — endpoint y autenticación real
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`ERP error ${res.status}: ${path}`);
  return res.json() as Promise<any>;
}

// --- API pública del servicio ---

export interface Articulo {
  codigo: string;
  descripcion: string;
  unidad_venta: string;
  precio_lista: number;
  activo: boolean;
}

export interface StockInfo {
  codigo: string;
  stock_disponible: number;
  stock_reservado: number;
  unidad: string;
}

export interface Cliente {
  id_cliente: string;
  razon_social: string;
  rut: string;
  telefono: string;
  direccion: string;
  condicion_pago: string;
}

export interface CrearPedidoPayload {
  id_cliente: string;
  tipo: 'presupuesto' | 'pedido';
  origen: 'whatsapp' | 'mercadolibre' | 'mostrador';
  referencia_externa?: string;
  items: Array<{ codigo_articulo: string; cantidad: number; precio_unitario: number }>;
  observaciones?: string;
}

export interface PedidoERPResponse {
  id_pedido_erp: string;
  numero_presupuesto: string;
  estado: string;
  total: number;
}

export async function buscarArticulo(texto: string): Promise<Articulo[]> {
  // TODO: validar con ATG — GET /api/v1/articulos?buscar={texto}
  if (MOCK_MODE) {
    const q = texto.toLowerCase();
    return MOCK_ARTICULOS.filter(a =>
      a.descripcion.toLowerCase().includes(q) ||
      a.codigo.toLowerCase().includes(q)
    ).slice(0, 5);
  }
  const data = await erpGet(`/api/v1/articulos?buscar=${encodeURIComponent(texto)}&limit=10`);
  return data.articulos || [];
}

export async function consultarStock(codigo: string): Promise<StockInfo> {
  // TODO: validar con ATG — GET /api/v1/articulos/{codigo}/stock
  if (MOCK_MODE) {
    const art = MOCK_ARTICULOS.find(a => a.codigo === codigo);
    return {
      codigo,
      stock_disponible: MOCK_STOCK[codigo] ?? 0,
      stock_reservado: 0,
      unidad: art?.unidad_venta || 'unidad',
    };
  }
  return erpGet(`/api/v1/articulos/${codigo}/stock`);
}

export async function buscarCliente(params: { telefono?: string; nombre?: string }): Promise<Cliente[]> {
  // TODO: validar con ATG — GET /api/v1/clientes?telefono= o ?buscar=
  if (MOCK_MODE) {
    if (params.telefono) {
      return MOCK_CLIENTES.filter(c => c.telefono === params.telefono);
    }
    if (params.nombre) {
      const q = params.nombre.toLowerCase();
      return MOCK_CLIENTES.filter(c => c.razon_social.toLowerCase().includes(q));
    }
    return [];
  }
  const qs = params.telefono
    ? `telefono=${encodeURIComponent(params.telefono)}`
    : `buscar=${encodeURIComponent(params.nombre || '')}`;
  const data = await erpGet(`/api/v1/clientes?${qs}`);
  return data.clientes || [];
}

export async function crearPedidoERP(payload: CrearPedidoPayload): Promise<PedidoERPResponse> {
  // TODO: validar con ATG — POST /api/v1/pedidos
  if (MOCK_MODE) {
    const num = Math.floor(Math.random() * 9000) + 1000;
    const total = payload.items.reduce((s, i) => s + i.cantidad * i.precio_unitario, 0);
    return {
      id_pedido_erp: `PED-${new Date().getFullYear()}-${num}`,
      numero_presupuesto: `PRES-${num}`,
      estado: 'pendiente',
      total,
    };
  }
  return erpPost('/api/v1/pedidos', payload);
}
