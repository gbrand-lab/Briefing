"use client";
import { useSyncExternalStore } from "react";
import type { DB } from "./types";

/**
 * Persistência provisória (localStorage). É a única camada que toca o armazenamento:
 * ao conectar um backend, troque as funções de `api.ts` por chamadas HTTP e use este
 * módulo apenas como cache, ou remova-o.
 */
const KEY = "gbrand-briefing:v1";
export const EMPTY_DB: DB = { version: 1, clients: [], briefings: [], tokens: [], responses: {}, notes: [] };

let cache: { raw: string | null; db: DB } | null = null;
const listeners = new Set<() => void>();

export function readDB(): DB {
  if (typeof window === "undefined") return EMPTY_DB;
  const raw = window.localStorage.getItem(KEY);
  if (cache && cache.raw === raw) return cache.db;
  let db = EMPTY_DB;
  if (raw) {
    try { const p = JSON.parse(raw) as DB; if (p && p.version === 1) db = p; } catch { /* dados corrompidos: começa vazio */ }
  }
  cache = { raw, db };
  return db;
}

export function writeDB(db: DB) {
  const raw = JSON.stringify(db);
  window.localStorage.setItem(KEY, raw); // pode lançar QuotaExceededError; quem chama trata
  cache = { raw, db };
  listeners.forEach((l) => l());
}

export function mutate<T>(fn: (db: DB) => T): T {
  const cur = readDB();
  const draft: DB = { ...cur, clients: [...cur.clients], briefings: [...cur.briefings], tokens: [...cur.tokens], responses: { ...cur.responses }, notes: [...cur.notes] };
  const result = fn(draft);
  writeDB(draft);
  return result;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) cb(); };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}

export function useDB(): DB { return useSyncExternalStore(subscribe, readDB, () => EMPTY_DB); }
export function useHydrated(): boolean { return useSyncExternalStore(() => () => {}, () => true, () => false); }
