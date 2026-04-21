CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  origen TEXT NOT NULL,
  cliente_nombre TEXT,
  cliente_telefono TEXT,
  ml_orden_id TEXT,
  mensaje_original TEXT,
  notas TEXT,
  estado TEXT NOT NULL DEFAULT 'recibido',
  erp_pedido_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pedido_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  codigo_articulo TEXT,
  descripcion TEXT,
  cantidad_solicitada REAL,
  cantidad_confirmada REAL,
  precio_unitario REAL,
  unidad TEXT,
  disponible_stock INTEGER
);

CREATE TABLE IF NOT EXISTS pedido_eventos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  tipo TEXT NOT NULL,
  descripcion TEXT,
  usuario TEXT DEFAULT 'sistema',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mensajes_descartados (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  remitente_telefono TEXT,
  remitente_nombre TEXT,
  mensaje TEXT,
  motivo_descarte TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
