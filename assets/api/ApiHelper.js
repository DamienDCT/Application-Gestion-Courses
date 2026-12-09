// api/apiFetch.js
import { API_BASE } from '../context.js';

export async function apiFetch(path, { json, ...options } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(json !== undefined && { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
    body: json !== undefined ? JSON.stringify(json) : options.body,
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? `Erreur serveur (${response.status})`);
  }
  return data;
}

export function toPayload(f){ 
    Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v === '' ? null : Number(v)]));
}