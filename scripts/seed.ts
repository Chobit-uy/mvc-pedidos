// Script de seed — 20 pedidos de prueba con productos MVC Equipamientos
// Uso: npm run seed

import 'dotenv/config';
import { getDb, initDb } from '../src/db/database';

const PEDIDOS_DEMO = [
  // ── RECIBIDOS (5) ─────────────────────────────────────────────────────────
  {
    origen: 'whatsapp_directo',
    cliente_nombre: 'Construcciones Pérez Hnos.',
    cliente_telefono: '+59891234567',
    mensaje_original: 'buenas! necesitamos 4 andamios tubulares y 2 escaleras de aluminio 6m para obra en pocitos, urge para el lunes',
    notas: 'Urgente para el lunes — obra en Pocitos',
    estado: 'recibido',
    items: [
      { descripcion: 'Andamio tubular frame 1.5m x 1m', cantidad: 4, codigo: 'EQP-001', precio: 4500.00, unidad: 'set', stock: 1 },
      { descripcion: 'Escalera aluminio extensible 6m', cantidad: 2, codigo: 'EQP-002', precio: 3200.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'mercadolibre',
    cliente_nombre: 'Ricardo Fagúndez',
    cliente_telefono: '+59892556677',
    ml_orden_id: '8834201',
    mensaje_original: 'Nueva venta ML! Orden #8834201 - Comprador: Ricardo Fagúndez - Amoladora angular 4.5" x2 - Dir: Av. Italia 3456, Montevideo',
    notas: 'Dirección: Av. Italia 3456, Montevideo',
    estado: 'recibido',
    items: [
      { descripcion: 'Amoladora angular 4.5" 750W', cantidad: 2, codigo: 'EQP-005', precio: 2800.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'whatsapp_directo',
    cliente_nombre: 'Taller Metalúrgico San José',
    cliente_telefono: '+59893445566',
    mensaje_original: 'hola, me pueden cotizar 1 soldadora inversora 200A y 1 compresor de aire 50L? somos taller, necesitamos factura',
    notas: 'Cliente requiere factura — condición crédito 30 días',
    estado: 'recibido',
    items: [
      { descripcion: 'Soldadora inversora MMA 200A', cantidad: 1, codigo: 'EQP-007', precio: 12500.00, unidad: 'unidad', stock: 1 },
      { descripcion: 'Compresor de aire 50L 2HP', cantidad: 1, codigo: 'EQP-004', precio: 8500.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'manual',
    cliente_nombre: 'Municipio de Canelones',
    cliente_telefono: '+59894667788',
    mensaje_original: 'Licitación 2024/089 — 10 cascos ANSI, 10 arneses doble cola, 5 carretillas neumáticas para cuadrillas de obra',
    notas: 'Compra pública — requiere documentación licitación 2024/089',
    estado: 'recibido',
    items: [
      { descripcion: 'Casco de seguridad ANSI Z89',  cantidad: 10, codigo: 'EQP-010', precio: 320.00,  unidad: 'unidad', stock: 0 },
      { descripcion: 'Arnés de seguridad doble cola', cantidad: 10, codigo: 'EQP-015', precio: 1850.00, unidad: 'unidad', stock: 0 },
      { descripcion: 'Carretilla neumática 200kg',    cantidad: 5,  codigo: 'EQP-016', precio: 2200.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'mercadolibre',
    cliente_nombre: 'Laura Suárez',
    cliente_telefono: '+59895778899',
    ml_orden_id: '9021445',
    mensaje_original: 'Nueva venta ML! Orden #9021445 - Comprador: Laura Suárez - Hidrolavadora 1500W x1 - Dir: Br. España 2100, Parque Rodó',
    notas: 'Dirección: Br. España 2100, Parque Rodó',
    estado: 'recibido',
    items: [
      { descripcion: 'Hidrolavadora 1500W 120 bar', cantidad: 1, codigo: 'EQP-011', precio: 14200.00, unidad: 'unidad', stock: 1 },
    ],
  },

  // ── EN PREPARACIÓN (3) ────────────────────────────────────────────────────
  {
    origen: 'whatsapp_directo',
    cliente_nombre: 'Ferretería El Clavo SRL',
    cliente_telefono: '+59891122334',
    mensaje_original: 'pedido habitual: 5 taladros percutores 800W, 5 amoladoras 750W y 3 lijadoras orbitales. para restock tienda',
    notas: 'Cliente frecuente — restock mensual',
    estado: 'en_preparacion',
    items: [
      { descripcion: 'Taladro percutor 13mm 800W', cantidad: 5, codigo: 'EQP-014', precio: 3400.00, unidad: 'unidad', stock: 1 },
      { descripcion: 'Amoladora angular 4.5" 750W', cantidad: 5, codigo: 'EQP-005', precio: 2800.00, unidad: 'unidad', stock: 1 },
      { descripcion: 'Lijadora orbital 5" 300W',    cantidad: 3, codigo: 'EQP-018', precio: 2100.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'mercadolibre',
    cliente_nombre: 'Pablo Rodríguez',
    cliente_telefono: '+59892334455',
    ml_orden_id: '8756320',
    mensaje_original: 'Nueva venta ML! Orden #8756320 - Comprador: Pablo Rodríguez - Rotomartillo SDS+ x1 - Dir: Av. Millán 3200, Sayago',
    notas: 'Dirección: Av. Millán 3200, Sayago',
    estado: 'en_preparacion',
    items: [
      { descripcion: 'Rotomartillo SDS+ 26mm 800W', cantidad: 1, codigo: 'EQP-006', precio: 6200.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'whatsapp_directo',
    cliente_nombre: 'Empresa Forestal Tacuarembó',
    cliente_telefono: '+59893556677',
    mensaje_original: 'necesitamos 3 motosierras 45cm para trabajo forestal en campaña, con guías de repuesto',
    notas: 'Requiere guías de repuesto (consultar stock accesorios)',
    estado: 'en_preparacion',
    items: [
      { descripcion: 'Motosierra de poda 45cm 2.8kW', cantidad: 3, codigo: 'EQP-012', precio: 18500.00, unidad: 'unidad', stock: 1 },
    ],
  },

  // ── LISTO (3) ─────────────────────────────────────────────────────────────
  {
    origen: 'whatsapp_directo',
    cliente_nombre: 'Obra Viva Constructora',
    cliente_telefono: '+59894667788',
    mensaje_original: '2 generadores 5.5kva para obrador en ciudad vieja, necesitan para el jueves sí o sí',
    notas: 'Entrega obligatoria el jueves — obrador Ciudad Vieja',
    estado: 'listo',
    items: [
      { descripcion: 'Generador portátil 5.5kVA monofásico', cantidad: 2, codigo: 'EQP-003', precio: 28000.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'manual',
    cliente_nombre: 'Supermercado Ta-Ta Pando',
    cliente_telefono: '+59895889900',
    mensaje_original: '1 transpaleta hidráulica 2500kg y 1 pulidora de piso 17" para mantenimiento de local',
    notas: 'Entrega en depósito central Pando — coordinar con encargado Martínez',
    estado: 'listo',
    items: [
      { descripcion: 'Transpaleta hidráulica 2500kg', cantidad: 1, codigo: 'EQP-009', precio: 9800.00,  unidad: 'unidad', stock: 1 },
      { descripcion: 'Pulidora de piso 17" 1.5HP',    cantidad: 1, codigo: 'EQP-020', precio: 22500.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'mercadolibre',
    cliente_nombre: 'Álvaro Méndez',
    cliente_telefono: '+59891001122',
    ml_orden_id: '8912634',
    mensaje_original: 'Nueva venta ML! Orden #8912634 - Comprador: Álvaro Méndez - Sierra circular 7-1/4" x1 + Nivel láser x1 - Dir: Av. Dr. Lamas 1750, Punta Carretas',
    notas: 'Dirección: Av. Dr. Lamas 1750, Punta Carretas',
    estado: 'listo',
    items: [
      { descripcion: 'Sierra circular 7-1/4" 1400W',  cantidad: 1, codigo: 'EQP-013', precio: 5600.00, unidad: 'unidad', stock: 1 },
      { descripcion: 'Nivel láser autonivelante 360°', cantidad: 1, codigo: 'EQP-017', precio: 7800.00, unidad: 'unidad', stock: 1 },
    ],
  },

  // ── FACTURADO (3 — visibles en Logística para despacho) ───────────────────
  {
    origen: 'whatsapp_directo',
    cliente_nombre: 'Carpintería Fina Mbopí',
    cliente_telefono: '+59892113344',
    mensaje_original: '2 sierras circulares y 4 lijadoras orbitales para taller en Maroñas',
    notas: 'Dirección: Camino Maldonado 3800, Maroñas',
    estado: 'facturado',
    erp_pedido_id: 'FAC-2024-0201',
    items: [
      { descripcion: 'Sierra circular 7-1/4" 1400W', cantidad: 2, codigo: 'EQP-013', precio: 5600.00, unidad: 'unidad', stock: 1 },
      { descripcion: 'Lijadora orbital 5" 300W',      cantidad: 4, codigo: 'EQP-018', precio: 2100.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'mercadolibre',
    cliente_nombre: 'Sebastián Torres',
    cliente_telefono: '+59893224455',
    ml_orden_id: '9103887',
    mensaje_original: 'Nueva venta ML! Orden #9103887 - Comprador: Sebastián Torres - Bomba centrífuga 1HP x2 - Dir: Cno. Castro 1200, Peñarol',
    notas: 'Dirección: Cno. Castro 1200, Peñarol',
    estado: 'facturado',
    erp_pedido_id: 'FAC-2024-0202',
    items: [
      { descripcion: 'Bomba centrífuga 1HP 1"', cantidad: 2, codigo: 'EQP-008', precio: 4800.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'manual',
    cliente_nombre: 'Planta Industrial Conaprole',
    cliente_telefono: '+59894335566',
    mensaje_original: '1 compresor tornillo 10HP para planta lechera Ruta 5 km 24',
    notas: 'Dirección: Ruta 5 km 24, Las Piedras — acceso por portería industrial',
    estado: 'facturado',
    erp_pedido_id: 'FAC-2024-0203',
    items: [
      { descripcion: 'Compresor tornillo 10HP 500L/min', cantidad: 1, codigo: 'EQP-019', precio: 85000.00, unidad: 'unidad', stock: 1 },
    ],
  },

  // ── EN RUTA (2) ───────────────────────────────────────────────────────────
  {
    origen: 'whatsapp_directo',
    cliente_nombre: 'Ingeniería Civil Fonseca',
    cliente_telefono: '+59895446677',
    mensaje_original: '6 andamios tubulares para obra nueva en buceo, junto con 2 escaleras',
    notas: 'Dirección: Av. Saldanha da Gama 3100, Buceo',
    estado: 'en_ruta',
    erp_pedido_id: 'FAC-2024-0195',
    items: [
      { descripcion: 'Andamio tubular frame 1.5m x 1m', cantidad: 6, codigo: 'EQP-001', precio: 4500.00, unidad: 'set',    stock: 1 },
      { descripcion: 'Escalera aluminio extensible 6m',  cantidad: 2, codigo: 'EQP-002', precio: 3200.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'mercadolibre',
    cliente_nombre: 'Gustavo Pereyra',
    cliente_telefono: '+59891557788',
    ml_orden_id: '8643122',
    mensaje_original: 'Nueva venta ML! Orden #8643122 - Comprador: Gustavo Pereyra - Soldadora inversora x1 - Dir: Av. Propios 3300, Brazo Oriental',
    notas: 'Dirección: Av. Propios 3300, Brazo Oriental',
    estado: 'en_ruta',
    erp_pedido_id: 'FAC-2024-0196',
    items: [
      { descripcion: 'Soldadora inversora MMA 200A', cantidad: 1, codigo: 'EQP-007', precio: 12500.00, unidad: 'unidad', stock: 1 },
    ],
  },

  // ── ENTREGADO (2) ─────────────────────────────────────────────────────────
  {
    origen: 'whatsapp_directo',
    cliente_nombre: 'Agro Sur Colonia',
    cliente_telefono: '+59892668899',
    mensaje_original: '2 bombas de agua 1HP para riego finca en colonia del sacramento',
    notas: null,
    estado: 'entregado',
    erp_pedido_id: 'FAC-2024-0188',
    items: [
      { descripcion: 'Bomba centrífuga 1HP 1"', cantidad: 2, codigo: 'EQP-008', precio: 4800.00, unidad: 'unidad', stock: 1 },
    ],
  },
  {
    origen: 'mercadolibre',
    cliente_nombre: 'Carlos Bentancur',
    cliente_telefono: '+59893779900',
    ml_orden_id: '8521099',
    mensaje_original: 'Nueva venta ML! Orden #8521099 - Comprador: Carlos Bentancur - Hidrolavadora 1500W x1',
    notas: null,
    estado: 'entregado',
    erp_pedido_id: 'FAC-2024-0189',
    items: [
      { descripcion: 'Hidrolavadora 1500W 120 bar', cantidad: 1, codigo: 'EQP-011', precio: 14200.00, unidad: 'unidad', stock: 1 },
    ],
  },

  // ── REQUIERE REVISIÓN (1) ─────────────────────────────────────────────────
  {
    origen: 'whatsapp_directo',
    cliente_nombre: 'Municipio Rivera',
    cliente_telefono: '+59894880011',
    mensaje_original: 'quiero pedir 15 cascos ansi y 15 arneses para cuadrillas de mantenimiento',
    notas: 'Sin stock — EQP-010 y EQP-015 en quiebre. Consultar reposición.',
    estado: 'requiere_revision',
    items: [
      { descripcion: 'Casco de seguridad ANSI Z89',  cantidad: 15, codigo: 'EQP-010', precio: 320.00,  unidad: 'unidad', stock: 0 },
      { descripcion: 'Arnés de seguridad doble cola', cantidad: 15, codigo: 'EQP-015', precio: 1850.00, unidad: 'unidad', stock: 0 },
    ],
  },

  // ── CANCELADO (1) ─────────────────────────────────────────────────────────
  {
    origen: 'whatsapp_directo',
    cliente_nombre: 'Martín Vásquez',
    cliente_telefono: '+59895991122',
    mensaje_original: 'buen día, me interesa el generador 5.5kva pero necesito para hoy, lo tienen?',
    notas: 'Cliente canceló — no podía esperar. Recontactar.',
    estado: 'cancelado',
    items: [
      { descripcion: 'Generador portátil 5.5kVA monofásico', cantidad: 1, codigo: 'EQP-003', precio: 28000.00, unidad: 'unidad', stock: 1 },
    ],
  },
];

async function seed() {
  await initDb();
  const db = getDb();

  console.log('[Seed] Limpiando datos previos...');
  await db.execute('DELETE FROM pedido_eventos');
  await db.execute('DELETE FROM pedido_items');
  await db.execute('DELETE FROM mensajes_descartados');
  await db.execute('DELETE FROM pedidos');

  for (const p of PEDIDOS_DEMO) {
    const result = await db.execute({
      sql: `INSERT INTO pedidos (origen, cliente_nombre, cliente_telefono, ml_orden_id, mensaje_original, notas, estado, erp_pedido_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        p.origen,
        p.cliente_nombre,
        p.cliente_telefono,
        (p as any).ml_orden_id || null,
        p.mensaje_original,
        p.notas,
        p.estado,
        (p as any).erp_pedido_id || null,
      ],
    });
    const pedidoId = Number(result.lastInsertRowid);

    for (const item of p.items) {
      await db.execute({
        sql: `INSERT INTO pedido_items (pedido_id, codigo_articulo, descripcion, cantidad_solicitada, cantidad_confirmada, precio_unitario, unidad, disponible_stock)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [pedidoId, item.codigo, item.descripcion, item.cantidad, item.cantidad, item.precio, item.unidad, item.stock],
      });
    }

    await db.execute({
      sql: `INSERT INTO pedido_eventos (pedido_id, tipo, descripcion, usuario) VALUES (?, 'creado', 'Pedido de demo (seed)', 'sistema')`,
      args: [pedidoId],
    });

    console.log(`[Seed] ✓ #${String(pedidoId).padStart(3, ' ')} — ${p.cliente_nombre.padEnd(32)} (${p.estado})`);
  }

  // Mensajes descartados de ejemplo
  await db.execute({
    sql: `INSERT INTO mensajes_descartados (remitente_telefono, remitente_nombre, mensaje, motivo_descarte)
          VALUES (?, ?, ?, ?)`,
    args: ['+59891234567', 'Ricardo Fagúndez', 'ya llegó mi pedido?', 'consulta'],
  });
  await db.execute({
    sql: `INSERT INTO mensajes_descartados (remitente_telefono, remitente_nombre, mensaje, motivo_descarte)
          VALUES (?, ?, ?, ?)`,
    args: ['+59892556677', 'Laura Suárez', 'gracias! todo perfecto 👍', 'confirmación'],
  });

  console.log(`\n[Seed] ✅ ${PEDIDOS_DEMO.length} pedidos + 2 mensajes descartados cargados.`);
  console.log('[Seed]    Levantá el servidor con: npm run dev\n');
  process.exit(0);
}

seed().catch(err => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
