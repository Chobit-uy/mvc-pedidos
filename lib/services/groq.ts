import Groq from 'groq-sdk';
import type { GroqParseResult } from '../types';

let _groq: Groq | null = null;

function getGroq(): Groq {
  if (!_groq) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error('GROQ_API_KEY not set');
    _groq = new Groq({ apiKey });
  }
  return _groq;
}

const SYSTEM_PROMPT = `Eres un asistente de MVC Equipamientos, una distribuidora uruguaya de maquinaria y equipamiento de construcción.
Extrae información de pedidos de mensajes de WhatsApp o texto libre.

Responde SIEMPRE con JSON válido con esta estructura:
{
  "cliente_nombre": "string o null",
  "cliente_telefono": "string o null",
  "notas": "string o null - observaciones adicionales",
  "items": [
    {
      "descripcion": "string - descripción del producto",
      "cantidad": number,
      "codigo_articulo": "string o null - si se menciona código EQP-XXX",
      "unidad": "string o null - unidad de medida",
      "precio_unitario": number o null
    }
  ]
}

Si no puedes extraer algún campo, ponlo en null.
Items debe tener al menos 1 elemento.
No incluyas explicaciones, solo el JSON.`;

export async function parsePedidoFromText(text: string): Promise<GroqParseResult> {
  const groq = getGroq();
  const model = process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile';

  const completion = await groq.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: text },
    ],
    temperature: 0.1,
    max_tokens: 1024,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error('Groq returned empty response');

  // Extract JSON from response (may be wrapped in markdown code blocks)
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) ?? null;
  const jsonStr = jsonMatch ? jsonMatch[1].trim() : content.trim();

  const parsed = JSON.parse(jsonStr) as GroqParseResult;

  if (!parsed.items || !Array.isArray(parsed.items) || parsed.items.length === 0) {
    throw new Error('No se pudieron extraer items del pedido');
  }

  return parsed;
}
