import 'dotenv/config';
import express from 'express';
import { resolve } from 'path';
import { initDb } from '../src/db/database';
import pedidosRouter from '../src/routes/pedidos';
import webhooksRouter from '../src/routes/webhooks';
import eventsRouter from '../src/routes/events';
import { validateWebhookSecret } from '../src/middleware/auth';

const app = express();
app.set('strict routing', false); // /foo y /foo/ son equivalentes, sin redirect
const pub = resolve(process.cwd(), 'public');

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// CORS
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,X-API-Key,X-Webhook-Secret');
  if (req.method === 'OPTIONS') { res.sendStatus(204); return; }
  next();
});

// Init DB lazy — antes de las rutas
let dbReady = false;
async function ensureDb() {
  if (!dbReady) { await initDb(); dbReady = true; }
}
app.use(async (_req, _res, next) => {
  try { await ensureDb(); } catch (_) {}
  next();
});

// Servir solo el directorio /css/ y /img/ como estáticos (evita 301 en subdirs HTML)
app.use('/css', express.static(resolve(pub, 'css'), { redirect: false }));
app.use('/img', express.static(resolve(pub, 'img'), { redirect: false }));
app.use('/js',  express.static(resolve(pub, 'js'),  { redirect: false }));

// Páginas HTML — rutas explícitas
const html = (file: string) => (_req: any, res: any) =>
  res.sendFile(resolve(pub, file));

app.get('/',                html('index.html'));
app.get('/deposito',        html('deposito/index.html'));
app.get('/facturacion',     html('facturacion/index.html'));
app.get('/logistica',       html('logistica/index.html'));
app.get('/pedidos/nuevo',   html('pedidos/nuevo.html'));
app.get('/pedidos/listado', html('pedidos/listado.html'));

// Rutas API
app.use('/api/webhooks', validateWebhookSecret, webhooksRouter);
app.use('/api/pedidos', pedidosRouter);
app.use('/api', eventsRouter);

// Dev local
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  ensureDb().then(() => {
    app.listen(PORT, () => {
      const b = `http://localhost:${PORT}`;
      console.log(`\n🚀 ${process.env.APP_NAME || 'MVC Pedidos'} → ${b}`);
      console.log(`   📦 Depósito:    ${b}/deposito`);
      console.log(`   🧾 Facturación: ${b}/facturacion`);
      console.log(`   🚚 Logística:   ${b}/logistica`);
      console.log(`   📋 Listado:     ${b}/pedidos/listado\n`);
    });
  });
}

export default app;
