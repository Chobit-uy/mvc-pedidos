// PSIG mock catalog — 20 products
export interface ProductoCatalogo {
  codigo: string;
  descripcion: string;
  precio: number;
  stock: number;
  unidad: string;
}

const CATALOGO_MOCK: ProductoCatalogo[] = [
  { codigo: 'EQP-001', descripcion: 'Andamio tubular frame 1.5m x 1m', precio: 4500, stock: 8, unidad: 'set' },
  { codigo: 'EQP-002', descripcion: 'Escalera aluminio extensible 6m', precio: 3200, stock: 5, unidad: 'unidad' },
  { codigo: 'EQP-003', descripcion: 'Generador portátil 5.5kVA monofásico', precio: 28000, stock: 3, unidad: 'unidad' },
  { codigo: 'EQP-004', descripcion: 'Compresor de aire 50L 2HP', precio: 8500, stock: 6, unidad: 'unidad' },
  { codigo: 'EQP-005', descripcion: 'Amoladora angular 4.5" 750W', precio: 2800, stock: 12, unidad: 'unidad' },
  { codigo: 'EQP-006', descripcion: 'Rotomartillo SDS+ 26mm 800W', precio: 6200, stock: 4, unidad: 'unidad' },
  { codigo: 'EQP-007', descripcion: 'Soldadora inversora MMA 200A', precio: 12500, stock: 5, unidad: 'unidad' },
  { codigo: 'EQP-008', descripcion: 'Bomba centrífuga 1HP 1"', precio: 4800, stock: 7, unidad: 'unidad' },
  { codigo: 'EQP-009', descripcion: 'Transpaleta hidráulica 2500kg', precio: 9800, stock: 2, unidad: 'unidad' },
  { codigo: 'EQP-010', descripcion: 'Casco de seguridad ANSI Z89', precio: 320, stock: 0, unidad: 'unidad' },
  { codigo: 'EQP-011', descripcion: 'Hidrolavadora 1500W 120 bar', precio: 14200, stock: 4, unidad: 'unidad' },
  { codigo: 'EQP-012', descripcion: 'Motosierra de poda 45cm 2.8kW', precio: 18500, stock: 3, unidad: 'unidad' },
  { codigo: 'EQP-013', descripcion: 'Sierra circular 7-1/4" 1400W', precio: 5600, stock: 6, unidad: 'unidad' },
  { codigo: 'EQP-014', descripcion: 'Taladro percutor 13mm 800W', precio: 3400, stock: 10, unidad: 'unidad' },
  { codigo: 'EQP-015', descripcion: 'Arnés de seguridad doble cola', precio: 1850, stock: 0, unidad: 'unidad' },
  { codigo: 'EQP-016', descripcion: 'Carretilla neumática 200kg', precio: 2200, stock: 8, unidad: 'unidad' },
  { codigo: 'EQP-017', descripcion: 'Nivel láser autonivelante 360°', precio: 7800, stock: 3, unidad: 'unidad' },
  { codigo: 'EQP-018', descripcion: 'Lijadora orbital 5" 300W', precio: 2100, stock: 9, unidad: 'unidad' },
  { codigo: 'EQP-019', descripcion: 'Compresor tornillo 10HP 500L/min', precio: 85000, stock: 1, unidad: 'unidad' },
  { codigo: 'EQP-020', descripcion: 'Pulidora de piso 17" 1.5HP', precio: 22500, stock: 2, unidad: 'unidad' },
];

export function buscarProducto(codigo: string): ProductoCatalogo | null {
  return CATALOGO_MOCK.find((p) => p.codigo === codigo) ?? null;
}

export function buscarProductoPorDescripcion(desc: string): ProductoCatalogo | null {
  const lower = desc.toLowerCase();
  return (
    CATALOGO_MOCK.find((p) => p.descripcion.toLowerCase().includes(lower)) ?? null
  );
}

export function getCatalogo(): ProductoCatalogo[] {
  return CATALOGO_MOCK;
}

export function verificarStock(
  codigo: string,
  cantidad: number
): { disponible: boolean; stock_actual: number } {
  const producto = buscarProducto(codigo);
  if (!producto) return { disponible: false, stock_actual: 0 };
  return {
    disponible: producto.stock >= cantidad,
    stock_actual: producto.stock,
  };
}
