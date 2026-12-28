// Cliente IA unificado. Todo se ejecuta en el navegador del usuario:
// la API key nunca pasa por ningún servidor nuestro (no hay servidor).

const DEFAULT_TEMPERATURE = 0.4
const ANTHROPIC_VERSION = '2023-06-01'

const DEFAULTS = {
  kimi: { baseUrl: 'https://api.moonshot.ai/v1', model: 'kimi-k3' },
  gpt: { baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  claude: { baseUrl: 'https://api.anthropic.com/v1', model: 'claude-sonnet-4-5' },
  ollama: { baseUrl: 'http://localhost:11434/v1', model: 'llama3.1:8b' },
}

// Kimi tiene DOS sistemas (la distinción vive en Avanzado, no en el selector):
// - subscription: Kimi Code, la cuota de tu membresía (endpoint OpenAI-compatible,
//   overseas api.kimi.ai; en dev pasa por el proxy /kimi-code por CORS).
// - platform: Kimi Open Platform, API de pago por uso (api.moonshot.ai).
export const KIMI_MODES = {
  subscription: {
    keySlot: 'kimicode',
    // api.kimi.ai no envía CORS: pasa por el server local de la app (proxy /kimi-code).
    baseUrl: '/kimi-code',
    defaultModel: 'k3.2-flash',
    // El endpoint de Kimi Code rechaza cualquier temperature distinta de 1.
    temperature: 1,
    models: ['k3.2-flash', 'k3.1-pro', 'k3.1-pro-highspeed', 'k3', 'k3-256k', 'kimi-for-coding', 'kimi-for-coding-highspeed'],
  },
  platform: {
    keySlot: 'kimi',
    baseUrl: 'https://api.moonshot.ai/v1',
    defaultModel: 'kimi-k3',
    models: ['kimi-k3', 'kimi-k3.1-pro'],
  },
}

// Modelos conocidos por proveedor para el selector (Kimi se toma de KIMI_MODS)
export const PROVIDER_MODELS = {
  gpt: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-4.1'],
  claude: ['claude-sonnet-4-5', 'claude-opus-4-5', 'claude-haiku-4-5'],
  ollama: ['llama3.1:8b', 'llama3.2:3b', 'qwen2.5:7b', 'mistral:7b', 'kimi-k2'],
}

export function providerDefaults(provider) {
  return DEFAULTS[provider] || DEFAULTS.gpt
}

async function callOpenAICompatible(s, messages, json) {
  const res = await fetch(`${s.baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(s.apiKey ? { Authorization: `Bearer ${s.apiKey}` } : {}),
    },
    body: JSON.stringify({
      model: s.model,
      messages,
      // Kimi Code solo acepta su temperature propia; el resto usa el default.
      temperature: s.temperature ?? DEFAULT_TEMPERATURE,
      ...(json ? { response_format: { type: 'json_object' } } : {}),
    }),
  })
  if (!res.ok) throw new Error(`${res.status}: ${(await res.text())}`)
  const data = await res.json()
  return data.choices?.[0]?.message?.content ?? ''
}

async function callClaude(s, messages, json) {
  const system = messages.find((m) => m.role === 'system')?.content || ''
  const msgs = messages.filter((m) => m.role !== 'system')
  const res = await fetch(`${s.baseUrl.replace(/\/$/, '')}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': s.apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: s.model,
      max_tokens: 4096,
      system: system + (json ? '\nRespond ONLY with a JSON object, no prose.' : ''),
      messages: msgs,
    }),
  })
  if (!res.ok) throw new Error(`${res.status}: ${(await res.text())}`)
  const data = await res.json()
  return (data.content || []).map((b) => b.text || '').join('')
}

export async function callAI(settings, messages, { json = false } = {}) {
  if (!settings.provider) throw new Error('Proveedor no configurado')
  // Todos los proveedores activos usan protocolo OpenAI-compatible (Kimi Code
  // incluido); solo Claude usa la Messages API de Anthropic.
  if (settings.provider === 'claude') return callClaude(settings, messages, json)
  return callOpenAICompatible(settings, messages, json)
}

// Extrae JSON de una respuesta que pueda venir con fences ```json ... ```
export function extractJson(text) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  const candidate = fenced ? fenced[1] : text
  const start = candidate.indexOf('{')
  const end = candidate.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error('La respuesta no contiene JSON válido')
  return JSON.parse(candidate.slice(start, end + 1))
}

export function buildSettings(provider, apiKey, baseUrl, model) {
  const d = providerDefaults(provider)
  return {
    provider,
    apiKey: apiKey.trim(),
    baseUrl: (baseUrl || d.baseUrl).trim(),
    model: (model || d.model).trim(),
  }
}

// Convierte errores crudos de API en texto legible.
// '429: {"error":{"message":"Your account ... is suspended..."}}' -> mensaje limpio.
export function formatApiError(err) {
  const raw = String(err.message || err)
  const m = raw.match(/\{[\s\S]*\}$/)
  if (m) {
    try {
      const j = JSON.parse(m[0])
      const msg = j.error?.message || j.message || j.error
      if (msg) return msg
    } catch {
      // no era JSON completo: seguir con el texto crudo
    }
  }
  return raw
}

// Clasifica errores comunes en claves accionables para la UI.
export function classifyApiError(err) {
  const text = String(err.message || err).toLowerCase()
  if (text.includes('insufficient balance') || text.includes('suspended') || text.includes('quota'))
    return 'noBalance'
  if (text.includes('invalid api key') || text.includes('authentication') || text.includes('unauthorized') || text.includes('401'))
    return 'badKey'
  if (text.includes('404') && text.includes('model')) return 'badModel'
  if (text.includes('fetch') || text.includes('network') || text.includes('failed to fetch') || text.includes('connection'))
    return 'network'
  return null
}
