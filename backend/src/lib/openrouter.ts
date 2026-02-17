export const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';

export function openRouterHeaders(apiKey: string) {
  return {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  };
}

export async function listModels(apiKey: string) {
  const res = await fetch(`${OPENROUTER_BASE}/models`, {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  if (!res.ok) throw new Error(`MODELS_${res.status}`);
  const json = await res.json() as { data?: Array<{ id: string; name?: string }> };
  return (json.data || []).map(m => ({ id: m.id, name: m.name || m.id }));
}
