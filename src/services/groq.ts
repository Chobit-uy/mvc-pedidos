import Groq from 'groq-sdk';
import 'dotenv/config';

// Lazy init — evita crash en startup si GROQ_API_KEY no está en env todavía
let _groq: Groq | null = null;
function getGroq(): Groq {
  if (!_groq) {
    const key = process.env.GROQ_API_KEY;
    if (!key) throw new Error('GROQ_API_KEY no configurada. Revisar .env');
    _groq = new Groq({ apiKey: key });
  }
  return _groq;
}
const getModel = () => process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

export interface ItemParseado {
  descripcion: string;
  cantidad: number;
  unidad: string | null;
}

export interface ResultadoParseo {
  es_pedido: true;
  origen: 'whatsapp_directo' | 'mercadolibre';
  cliente_nombre: string;
  cliente_telefono: string;
  ml_orden_id: string | null;
  notas: string | null;
  items: ItemParseado[];
}

export interface ResultadoDescarte {
  es_pedido: false;
  motivo: string;
}

export type ResultadoClasificacion = ResultadoParseo | ResultadoDescarte;

const SYSTEM_PROMPT = `Eres el sistema de gestión de pedidos de una empresa distribuidora uruguaya (MVC / bordona).
Monitoreás un grupo de WhatsApp donde llegan pedidos de distintos tipos de clientes.

Dado un mensaje del grupo, debés:
1. Determinar si es un pedido de productos (puede ser texto libre, lista, o notificación de Mercado Libre)
2. Si es un pedido, extraer los artículos y detectar el origen

ORIGEN posibles:
- "whatsapp_directo": cliente o vendedor pidiendo en lenguaje natural
- "mercadolibre": la notificación tiene formato de ML (menciona "MercadoLibre", "ML", "orden #", "comprador:", etc.)

Devolvé ÚNICAMENTE un JSON válido sin texto adicional ni bloques de código markdown.

Si NO es un pedido:
{ "es_pedido": false, "motivo": "saludo / consulta / confirmación / otro" }

Si ES un pedido:
{
  "es_pedido": true,
  "origen": "whatsapp_directo" | "mercadolibre",
  "cliente_nombre": "nombre detectado o el del remitente si no se especifica otro",
  "cliente_telefono": "teléfono del remitente",
  "ml_orden_id": "número de orden ML si aplica, sino null",
  "notas": "instrucciones especiales: urgencia, horario, dirección, etc. o null",
  "items": [
    {
      "descripcion": "descripción tal como la mencionó el cliente",
      "cantidad": número,
      "unidad": "unidad si se menciona, sino null"
    }
  ]
}`;

export async function clasificarYParsear(
  mensaje: string,
  nombre: string,
  telefono: string
): Promise<ResultadoClasificacion> {
  const userMsg = `Mensaje del remitente "${nombre}" (+${telefono}):\n"${mensaje}"`;

  const completion = await getGroq().chat.completions.create({
    model: getModel(),
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userMsg },
    ],
    temperature: 0,
    max_tokens: 1024,
  });

  const raw = completion.choices[0]?.message?.content?.trim() || '';

  // Strip markdown code blocks if model adds them despite instructions
  const clean = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();

  return JSON.parse(clean) as ResultadoClasificacion;
}
