"use client";
import { useSyncExternalStore } from "react";

/**
 * Sessão de DEMONSTRAÇÃO (sem backend): aceita qualquer e-mail válido com senha de 6+ caracteres.
 * Substitua por Supabase Auth / API real — nenhuma credencial fixa existe no código.
 */
const KEY = "gbrand-briefing:session";
export interface Session { email: string; name: string }
const listeners = new Set<() => void>();
let snapCache: { raw: string | null; val: Session | null } = { raw: null, val: null };

function read(): Session | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(KEY);
  if (raw === snapCache.raw) return snapCache.val;
  let val: Session | null = null;
  try { val = raw ? (JSON.parse(raw) as Session) : null; } catch { val = null; }
  snapCache = { raw, val };
  return val;
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const h = (e: StorageEvent) => { if (e.key === KEY) cb(); };
  window.addEventListener("storage", h);
  return () => { listeners.delete(cb); window.removeEventListener("storage", h); };
}
export function useSession() { return useSyncExternalStore(subscribe, read, () => null); }

export async function signIn(email: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  await new Promise((r) => setTimeout(r, 450));
  const e = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return { ok: false, error: "Informe um e-mail válido." };
  if (password.length < 6) return { ok: false, error: "E-mail ou senha incorretos." };
  const name = e.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
  window.localStorage.setItem(KEY, JSON.stringify({ email: e, name } satisfies Session));
  listeners.forEach((l) => l());
  return { ok: true };
}
export function signOut() {
  window.localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}
