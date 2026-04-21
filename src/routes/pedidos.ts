import { Router, Request, Response } from 'express';
import { getDb } from '../db/database';
import { generarMensajeConfirmacion } from '../services/notificaciones';
import { clasificarYParsear } from '../services/groq';
import { buscarArticulo, consultarStock } from '../services/psig';

const router = Router();

const ESTADOS_VALIDOS = [
  'recibido', 'en_preparacion', 'listo',
  'facturado', 'en_ruta', 'entregado',
  'despachado', 'cancelado', 'requiere_revision',
];

// GET /api/pedidos/stats — contadores por estado + last_updated
router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const db = getDb();
    const rows = await db.execute(
      `SELECT estado, COUNT(*) as total FROM pedidos GROUP BY estado`
    );
    const stats: Record<string, number> = {};
    for (const row of rows.rows) {
      stats[row.estado as string] = Number(row.total);
    }
    const lastRow = await db.execute(
      `SELECT MAX(updated_at) as last_updated FROM pedidos`
    );
    res.json({ stats, last_updated: lastRow.rows[0]?.last_updated || null });
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener stats' });
  }
});

// GET /api/pedidos — listar con filtros opcionales
router.get('/', async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const estado = req.query.estado ? String(req.query.estado) : undefined;
    const origen = req.query.origen ? String(req.query.origen) : undefined;
    const fecha  = req.query.fecha  ? String(req.query.fecha)  : undefined;
    const limit  = req.query.limit  ? String(req.query.limit)  : undefined;
    let where = 'WHERE 1=1';
    const params: string[] = [];
    if (estado) { where += ' AND p.estado = ?'; params.push(estado); }
    if (origen) { where += ' AND p.origen = ?'; params.push(origen); }
    if (fecha)  { where += ' AND date(p.created_at) = ?'; params.push(fecha); }
    const rowLimit = Math.min(Number(limit) || 200, 1000);

    const result = await db.execute({
      sql: `SELECT p.*,
              (SELECT COUNT(*) FROM pedido_items WHERE pedido_id = p.id) as total_items,
              (SELECT COUNT(*) FROM pedido_items WHERE pedido_id = p.id AND disponible_stock = 0) as items_sin_stock,
              (SELECT GROUP_CONCAT(descripcion || ' x' || CAST(cantidad_solicitada AS INTEGER), ', ')
               FROM pedido_items WHERE pedido_id = p.id) as items_resumen
            FROM pedidos p
            ${where}
            ORDER BY p.created_at DESC
            LIMIT ${rowLimit}`,
      args: params,
    });

    res.json({ pedidos: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Error al listar pedidos' });
  }
});

// GET /api/pedidos/:id — detalle con items y eventos
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = String(req.params.id);
    const pedidoResult = await db.execute({ sql: 'SELECT * FROM pedidos WHERE id = ?', args: [id] });
    if (!pedidoResult.rows.length) {
      res.status(404).json({ error: 'Pedido no encontrado' });
      return;
    }
    const itemsResult  = await db.execute({ sql: 'SELECT * FROM pedido_items WHERE pedido_id = ? ORDER BY id', args: [id] });
    const eventosResult = await db.execute({ sql: 'SELECT * FROM pedido_eventos WHERE pedido_id = ? ORDER BY created_at DESC', args: [id] });

    res.json({
      pedido: pedidoResult.rows[0],
      items: itemsResult.rows,
      eventos: eventosResult.rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener pedido' });
  }
});

// PATCH /api/pedidos/:id/estado — cambiar estado
router.patch('/:id/estado', async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = String(req.params.id);
    const { estado, usuario } = req.body;
    if (!ESTADOS_VALIDOS.includes(estado)) {
      res.status(400).json({ error: 'Estado inválido', validos: ESTADOS_VALIDOS });
      return;
    }
    await db.execute({
      sql: `UPDATE pedidos SET estado = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      args: [String(estado), id],
    });
    await db.execute({
      sql: `INSERT INTO pedido_eventos (pedido_id, tipo, descripcion, usuario) VALUES (?, 'estado_cambiado', ?, ?)`,
      args: [id, `Estado cambiado a: ${estado}`, String(usuario || 'operador')],
    });
    res.json({ ok: true, estado });
  } catch (err) {
    res.status(500).json({ error: 'Error al cambiar estado' });
  }
});

// POST /api/pedidos — crear pedido manual (pasa por el mismo parser de Groq)
router.post('/', async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const { cliente_nombre, cliente_telefono, mensaje } = req.body;
    if (!mensaje) {
      res.status(400).json({ error: 'Falta el campo mensaje' });
      return;
    }

    let resultado;
    try {
      resultado = await clasificarYParsear(mensaje, cliente_nombre || 'Manual', cliente_telefono || '');
    } catch (parseErr) {
      await db.execute({
        sql: `INSERT INTO pedido_eventos (pedido_id, tipo, descripcion) VALUES (0, 'error_parsing', ?)`,
        args: [String(parseErr)],
      });
      res.status(422).json({ error: 'No se pudo parsear el mensaje', detalle: String(parseErr) });
      return;
    }

    if (!resultado.es_pedido) {
      res.status(422).json({ error: 'El mensaje no parece ser un pedido', motivo: (resultado as any).motivo });
      return;
    }

    const r = resultado as any;
    const pedidoResult = await db.execute({
      sql: `INSERT INTO pedidos (origen, cliente_nombre, cliente_telefono, ml_orden_id, mensaje_original, notas, estado)
            VALUES (?, ?, ?, ?, ?, ?, 'recibido')`,
      args: [r.origen, r.cliente_nombre || cliente_nombre, r.cliente_telefono || cliente_telefono, r.ml_orden_id, mensaje, r.notas],
    });
    const pedidoId = Number(pedidoResult.lastInsertRowid);

    for (const item of r.items || []) {
      const articulos = await buscarArticulo(item.descripcion);
      const articulo = articulos[0];
      let disponible = null;
      let codigo = null;
      let precio = null;
      if (articulo) {
        const stock = await consultarStock(articulo.codigo);
        disponible = stock.stock_disponible > 0 ? 1 : 0;
        codigo = articulo.codigo;
        precio = articulo.precio_lista;
      }
      await db.execute({
        sql: `INSERT INTO pedido_items (pedido_id, codigo_articulo, descripcion, cantidad_solicitada, precio_unitario, unidad, disponible_stock)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [pedidoId, codigo, item.descripcion, item.cantidad, precio, item.unidad, disponible],
      });
    }

    await db.execute({
      sql: `INSERT INTO pedido_eventos (pedido_id, tipo, descripcion, usuario) VALUES (?, 'creado', 'Pedido creado manualmente', 'operador')`,
      args: [pedidoId],
    });

    res.status(201).json({ ok: true, pedido_id: pedidoId });
  } catch (err) {
    res.status(500).json({ error: 'Error al crear pedido manual' });
  }
});

// POST /api/pedidos/:id/confirmar-cliente — genera texto para n8n
router.post('/:id/confirmar-cliente', async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = String(req.params.id);
    const pedidoResult = await db.execute({ sql: 'SELECT * FROM pedidos WHERE id = ?', args: [id] });
    if (!pedidoResult.rows.length) {
      res.status(404).json({ error: 'Pedido no encontrado' });
      return;
    }
    const pedido = pedidoResult.rows[0] as any;
    const itemsResult = await db.execute({ sql: 'SELECT * FROM pedido_items WHERE pedido_id = ?', args: [id] });

    const mensaje = generarMensajeConfirmacion({
      cliente_nombre: pedido.cliente_nombre,
      items: (itemsResult.rows as any[]).map(i => ({
        descripcion: i.descripcion,
        cantidad_solicitada: i.cantidad_solicitada,
        disponible_stock: i.disponible_stock,
        unidad: i.unidad,
      })),
      notas: pedido.notas,
    });

    await db.execute({
      sql: `INSERT INTO pedido_eventos (pedido_id, tipo, descripcion) VALUES (?, 'confirmacion_enviada', 'Confirmación generada para n8n')`,
      args: [id],
    });

    res.json({ telefono: pedido.cliente_telefono, mensaje });
  } catch (err) {
    res.status(500).json({ error: 'Error al generar confirmación' });
  }
});

// PATCH /api/pedidos/:id/erp-id — guardar ID de factura del ERP
router.patch('/:id/erp-id', async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = String(req.params.id);
    const { erp_pedido_id } = req.body;
    await db.execute({
      sql: `UPDATE pedidos SET erp_pedido_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      args: [String(erp_pedido_id), id],
    });
    await db.execute({
      sql: `INSERT INTO pedido_eventos (pedido_id, tipo, descripcion, usuario) VALUES (?, 'sincronizado_erp', ?, 'facturacion')`,
      args: [id, `ID ERP registrado: ${erp_pedido_id}`],
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Error al guardar ID ERP' });
  }
});

export default router;
