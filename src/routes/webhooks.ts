import { Router, Request, Response } from 'express';
import { getDb } from '../db/database';
import { clasificarYParsear, ResultadoParseo } from '../services/groq';
import { buscarArticulo, consultarStock } from '../services/psig';

const router = Router();

// POST /api/webhooks/grupo-whatsapp
// n8n monitorea el grupo y reenvía cada mensaje aquí
router.post('/grupo-whatsapp', async (req: Request, res: Response) => {
  const db = getDb();
  const {
    grupo_id,
    mensaje_id,
    remitente_telefono,
    remitente_nombre,
    mensaje,
    timestamp,
    tipo,
  } = req.body;

  // Solo procesamos mensajes de texto
  if (tipo && tipo !== 'text') {
    res.json({ procesado: false, motivo: 'tipo_no_texto' });
    return;
  }

  if (!mensaje) {
    res.status(400).json({ error: 'Falta el campo mensaje' });
    return;
  }

  let clasificacion;
  try {
    clasificacion = await clasificarYParsear(
      mensaje,
      remitente_nombre || 'Desconocido',
      remitente_telefono || ''
    );
  } catch (err) {
    // Error de Groq — no tirar el servidor, loggear y responder
    await db.execute({
      sql: `INSERT INTO pedido_eventos (pedido_id, tipo, descripcion) VALUES (0, 'error_parsing', ?)`,
      args: [`Error Groq: ${String(err)} | mensaje: ${mensaje}`],
    });
    res.json({ procesado: false, error: 'error_parsing' });
    return;
  }

  // Mensaje no es un pedido — guardar para auditoría
  if (!clasificacion.es_pedido) {
    await db.execute({
      sql: `INSERT INTO mensajes_descartados (remitente_telefono, remitente_nombre, mensaje, motivo_descarte)
            VALUES (?, ?, ?, ?)`,
      args: [remitente_telefono, remitente_nombre, mensaje, clasificacion.motivo],
    });
    res.json({ procesado: false, motivo: clasificacion.motivo });
    return;
  }

  const r = clasificacion as ResultadoParseo;

  // Insertar pedido
  let pedidoId: number;
  try {
    const pedidoResult = await db.execute({
      sql: `INSERT INTO pedidos (origen, cliente_nombre, cliente_telefono, ml_orden_id, mensaje_original, notas, estado)
            VALUES (?, ?, ?, ?, ?, ?, 'recibido')`,
      args: [r.origen, r.cliente_nombre, r.cliente_telefono, r.ml_orden_id, mensaje, r.notas],
    });
    pedidoId = Number(pedidoResult.lastInsertRowid);
  } catch (err) {
    res.status(500).json({ error: 'Error al guardar pedido' });
    return;
  }

  // Procesar ítems: buscar en ERP y consultar stock
  let hayQuiebre = false;
  for (const item of r.items || []) {
    let codigo = null;
    let precio = null;
    let disponible = null;
    let unidadErp = item.unidad;

    try {
      const articulos = await buscarArticulo(item.descripcion);
      const articulo = articulos[0];
      if (articulo) {
        const stock = await consultarStock(articulo.codigo);
        codigo = articulo.codigo;
        precio = articulo.precio_lista;
        unidadErp = articulo.unidad_venta;
        disponible = stock.stock_disponible > 0 ? 1 : 0;
        if (disponible === 0) hayQuiebre = true;
      }
    } catch (err) {
      await db.execute({
        sql: `INSERT INTO pedido_eventos (pedido_id, tipo, descripcion) VALUES (?, 'error_erp', ?)`,
        args: [pedidoId, `Error ERP consultando "${item.descripcion}": ${String(err)}`],
      });
    }

    await db.execute({
      sql: `INSERT INTO pedido_items (pedido_id, codigo_articulo, descripcion, cantidad_solicitada, precio_unitario, unidad, disponible_stock)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [pedidoId, codigo, item.descripcion, item.cantidad, precio, unidadErp, disponible],
    });
  }

  // Actualizar estado si hay quiebre
  if (hayQuiebre) {
    await db.execute({
      sql: `UPDATE pedidos SET estado = 'requiere_revision', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      args: [pedidoId],
    });
  }

  // Registrar evento de creación
  await db.execute({
    sql: `INSERT INTO pedido_eventos (pedido_id, tipo, descripcion, usuario) VALUES (?, 'creado', ?, 'sistema')`,
    args: [pedidoId, `Pedido creado desde grupo WhatsApp. Origen: ${r.origen}. Quiebre: ${hayQuiebre}`],
  });

  res.json({ procesado: true, pedido_id: pedidoId, quiebre: hayQuiebre });
});

export default router;
