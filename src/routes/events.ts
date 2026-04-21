// En Vercel serverless usamos polling en lugar de SSE.
// Este módulo expone los endpoints que el frontend consulta cada 5 segundos.
import { Router, Request, Response } from 'express';
import { getDb } from '../db/database';

const router = Router();

// GET /api/pedidos/stats — contadores + timestamp para polling
// (también expuesto en pedidos.ts pero lo duplicamos aquí para claridad de rutas)
router.get('/pedidos-poll', async (_req: Request, res: Response) => {
  try {
    const db = getDb();
    const statsResult = await db.execute(
      `SELECT estado, COUNT(*) as total FROM pedidos GROUP BY estado`
    );
    const stats: Record<string, number> = {};
    for (const row of statsResult.rows) {
      stats[row.estado as string] = Number(row.total);
    }

    const lastUpdated = await db.execute(
      `SELECT MAX(updated_at) as ts FROM pedidos`
    );

    // Últimos 50 pedidos activos para el kanban
    const pedidosResult = await db.execute(
      `SELECT p.*,
        (SELECT GROUP_CONCAT(descripcion || ' x' || CAST(cantidad_solicitada AS INTEGER), ', ')
         FROM pedido_items WHERE pedido_id = p.id) as items_resumen,
        (SELECT COUNT(*) FROM pedido_items WHERE pedido_id = p.id AND disponible_stock = 0) as items_sin_stock
       FROM pedidos p
       WHERE p.estado NOT IN ('despachado', 'cancelado')
       ORDER BY p.created_at DESC
       LIMIT 50`
    );

    res.json({
      stats,
      last_updated: lastUpdated.rows[0]?.ts || null,
      pedidos: pedidosResult.rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Error en poll' });
  }
});

// GET /api/health — healthcheck
router.get('/health', async (_req: Request, res: Response) => {
  try {
    const db = getDb();
    await db.execute('SELECT 1');
    res.json({ ok: true, db: 'connected', ts: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
});

export default router;
