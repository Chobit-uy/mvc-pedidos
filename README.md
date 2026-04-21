# REQ 2 — Automatización del Proceso de Pedidos

Sistema de gestión de pedidos para MVC/Bordona. Recibe pedidos desde un grupo de WhatsApp via n8n, los parsea con GroqCloud y los centraliza en un monitor kanban para el depósito.

## Stack

- **Backend**: Node.js 20 + Express + TypeScript
- **DB**: [Turso](https://turso.tech) (SQLite serverless)
- **LLM**: [GroqCloud](https://console.groq.com) — `llama-3.3-70b-versatile`
- **Deploy**: [Vercel](https://vercel.com)
- **Frontend**: HTML + CSS + JS vanilla (responsive mobile/tablet)

---

## Instalación local

```bash
cd req2-pedidos
npm install
cp .env.example .env
# Editar .env con tus claves
```

### Variables requeridas para desarrollo local

```env
TURSO_DB_URL=file:./data/pedidos.db   # archivo local, no necesita auth token
GROQ_API_KEY=gsk_...                   # obtener en https://console.groq.com
ERP_MOCK_MODE=true                     # usar mocks del ERP (no conecta al ERP real)
WEBHOOK_SECRET=cualquier_secreto
```

### Levantar el servidor

```bash
npm run dev
```

Abre: http://localhost:3000/deposito

### Cargar datos de prueba

```bash
npm run seed
```

Carga 5 pedidos demo. Luego refresca el monitor para verlos.

---

## Deploy en Vercel

### 1. Crear base de datos Turso

```bash
# Instalar CLI de Turso
curl -sSfL https://get.tur.so/install.sh | bash

# Crear DB
turso db create mvc-pedidos

# Obtener URL y token
turso db show mvc-pedidos --url
turso db tokens create mvc-pedidos
```

### 2. Inicializar el schema en Turso

```bash
# Con las variables de producción en tu .env local:
TURSO_DB_URL=libsql://mvc-pedidos-xxx.turso.io TURSO_AUTH_TOKEN=tu_token npm run db:init
```

### 3. Deploy en Vercel

```bash
npm i -g vercel
vercel

# Configurar variables de entorno en Vercel Dashboard o CLI:
vercel env add TURSO_DB_URL
vercel env add TURSO_AUTH_TOKEN
vercel env add GROQ_API_KEY
vercel env add ERP_MOCK_MODE       # true
vercel env add WEBHOOK_SECRET
vercel env add APP_NAME            # MVC Pedidos
```

### 4. Deploy producción

```bash
vercel --prod
```

---

## Endpoints API

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/webhooks/grupo-whatsapp` | n8n reenvía mensajes del grupo |
| `GET`  | `/api/pedidos` | Lista pedidos (filtros: `?estado=&origen=&fecha=`) |
| `GET`  | `/api/pedidos/stats` | Contadores por estado |
| `GET`  | `/api/pedidos/:id` | Detalle con ítems y eventos |
| `PATCH`| `/api/pedidos/:id/estado` | Cambiar estado |
| `POST` | `/api/pedidos` | Crear pedido manual |
| `POST` | `/api/pedidos/:id/confirmar-cliente` | Genera texto de confirmación para n8n |
| `GET`  | `/api/pedidos-poll` | Datos del kanban (usado por el frontend cada 5s) |
| `GET`  | `/api/health` | Healthcheck |

### Webhook de n8n — payload esperado

```json
{
  "grupo_id": "120363XXXXXXXX@g.us",
  "mensaje_id": "ABCDEF1234",
  "remitente_telefono": "+598XXXXXXXX",
  "remitente_nombre": "Juan Pérez",
  "mensaje": "necesito 3 cajas tornillos 5mm y 1 taladro bosch, para hoy",
  "timestamp": "2024-01-15T10:30:00Z",
  "tipo": "text"
}
```

Header requerido: `X-Webhook-Secret: <WEBHOOK_SECRET>`

---

## Integración ERP (PSIG ATG)

Con `ERP_MOCK_MODE=true` el sistema usa un catálogo ficticio de 10 artículos con stock variable (incluye 2 artículos con quiebre intencional para demos).

Cuando se confirmen los endpoints reales del ERP, **solo hay que modificar `src/services/psig.ts`**. Cada método tiene el comentario `// TODO: validar con ATG`.

---

## Estructura del proyecto

```
req2-pedidos/
├── api/index.ts          ← Entry point Vercel / dev local
├── src/
│   ├── db/               ← Schema + cliente Turso
│   ├── routes/           ← pedidos, webhooks, events
│   ├── services/         ← groq (parser), psig (ERP), notificaciones
│   └── middleware/       ← auth
├── public/
│   ├── deposito/         ← Monitor kanban (pantalla del depósito)
│   └── pedidos/          ← Formulario ingreso manual
├── scripts/seed.ts       ← Datos de demo
└── vercel.json
```
