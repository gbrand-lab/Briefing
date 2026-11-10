"use client";
/**
 * Camada de acesso a dados. TODA escrita da interface passa por aqui; hoje grava no navegador.
 * Para integrar um backend, mantenha as assinaturas e troque o corpo por chamadas à API.
 * Regras já aplicadas nesta camada (devem ser reforçadas no servidor): token só de briefing ativo,
 * envio único por briefing, arquivamento em vez de exclusão, reabertura explícita.
 */
import { BRIEFING_TEMPLATE } from "./briefing-template";
import { mutate, readDB, writeDB, EMPTY_DB } from "./store";
import type { Answers, Client, Briefing, DB } from "./types";
import { generateToken, newId } from "./utils";
import { buildSchema, normalizeAnswers } from "./validation";

const now = () => new Date().toISOString();

export type ClientInput = Pick<Client, "companyName" | "segment" | "contactName" | "contactEmail" | "contactPhone" | "internalNotes">;

export async function createClient(input: ClientInput): Promise<Client> {
  const c: Client = { ...input, id: newId(), archivedAt: null, createdAt: now(), updatedAt: now() };
  mutate((db) => { db.clients.push(c); });
  return c;
}
export async function updateClient(id: string, input: ClientInput) {
  mutate((db) => { db.clients = db.clients.map((c) => (c.id === id ? { ...c, ...input, updatedAt: now() } : c)); });
}
export async function setClientArchived(id: string, archived: boolean) {
  mutate((db) => { db.clients = db.clients.map((c) => (c.id === id ? { ...c, archivedAt: archived ? now() : null, updatedAt: now() } : c)); });
}

export async function createBriefing(input: { clientId: string; title: string; description: string }): Promise<Briefing> {
  const b: Briefing = { id: newId(), ...input, templateVersion: BRIEFING_TEMPLATE.version, createdAt: now(), updatedAt: now(), submittedAt: null, archivedAt: null };
  mutate((db) => { db.briefings.push(b); db.tokens.push({ token: generateToken(), briefingId: b.id, createdAt: now(), revokedAt: null }); });
  return b;
}
export async function setBriefingArchived(id: string, archived: boolean) {
  mutate((db) => { db.briefings = db.briefings.map((b) => (b.id === id ? { ...b, archivedAt: archived ? now() : null, updatedAt: now() } : b)); });
}
export async function revokeToken(briefingId: string) {
  mutate((db) => { db.tokens = db.tokens.map((t) => (t.briefingId === briefingId && !t.revokedAt ? { ...t, revokedAt: now() } : t)); });
}
/** Gera novo link e invalida o anterior. */
export async function regenerateToken(briefingId: string) {
  mutate((db) => {
    db.tokens = db.tokens.map((t) => (t.briefingId === briefingId && !t.revokedAt ? { ...t, revokedAt: now() } : t));
    db.tokens.push({ token: generateToken(), briefingId, createdAt: now(), revokedAt: null });
  });
}
/** Reabertura é ação administrativa explícita: mantém as respostas e libera novo envio. */
export async function reopenBriefing(briefingId: string) {
  mutate((db) => {
    db.briefings = db.briefings.map((b) => (b.id === briefingId ? { ...b, submittedAt: null, updatedAt: now() } : b));
    const r = db.responses[briefingId];
    if (r) db.responses[briefingId] = { ...r, submittedAt: null, updatedAt: now() };
    if (!db.tokens.some((t) => t.briefingId === briefingId && !t.revokedAt)) db.tokens.push({ token: generateToken(), briefingId, createdAt: now(), revokedAt: null });
  });
}

export async function addNote(briefingId: string, author: string, text: string) {
  const t = text.trim();
  if (!t) return;
  mutate((db) => { db.notes.push({ id: newId(), briefingId, author, text: t.slice(0, 4000), createdAt: now() }); });
}

export type PublicResult = { ok: true } | { ok: false; code: "invalid" | "already_submitted" | "validation" };

export async function saveDraft(token: string, answers: Answers, step: number): Promise<PublicResult> {
  const db = readDB();
  const tk = db.tokens.find((t) => t.token === token && !t.revokedAt);
  const b = tk && db.briefings.find((x) => x.id === tk.briefingId && !x.archivedAt);
  if (!b) return { ok: false, code: "invalid" };
  if (b.submittedAt) return { ok: false, code: "already_submitted" };
  mutate((d) => { d.responses[b.id] = { briefingId: b.id, answers, step, updatedAt: now(), submittedAt: null }; });
  return { ok: true };
}

/** Envio único e atômico: valida de novo contra o template e bloqueia reenvio. */
export async function submitBriefing(token: string, answers: Answers): Promise<PublicResult> {
  const db = readDB();
  const tk = db.tokens.find((t) => t.token === token && !t.revokedAt);
  const b = tk && db.briefings.find((x) => x.id === tk.briefingId && !x.archivedAt);
  if (!b) return { ok: false, code: "invalid" };
  if (b.submittedAt) return { ok: false, code: "already_submitted" };
  const clean = normalizeAnswers(BRIEFING_TEMPLATE, answers);
  if (!buildSchema(BRIEFING_TEMPLATE).safeParse(clean).success) return { ok: false, code: "validation" };
  const ts = now();
  mutate((d) => {
    d.responses[b.id] = { briefingId: b.id, answers: clean, step: 5, updatedAt: ts, submittedAt: ts };
    d.briefings = d.briefings.map((x) => (x.id === b.id ? { ...x, submittedAt: ts, updatedAt: ts } : x));
  });
  return { ok: true };
}

export function exportBackup(): string { return JSON.stringify(readDB(), null, 2); }
export function resetAll() { writeDB({ ...EMPTY_DB }); }
export function importDB(db: DB) { writeDB(db); }
