import { beforeEach, describe, expect, it } from "vitest";

// localStorage mínimo para rodar a camada de dados fora do navegador.
const mem = new Map<string, string>();
Object.assign(globalThis, {
  window: { localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) }, addEventListener() {}, removeEventListener() {} },
});

import * as api from "@/lib/api";
import { BRIEFING_TEMPLATE as T } from "@/lib/briefing-template";
import { briefingRows, overview, resolveToken } from "@/lib/selectors";
import { readDB } from "@/lib/store";
import { TOKEN_RE } from "@/lib/utils";
import { emptyAnswers } from "@/lib/validation";

const good = () => ({ ...emptyAnswers(T), q01: "A", q02: "B", q04: { value: "vendas" }, q05: "C", q07: "D", q08: "E", q14: "Nenhuma no momento" });
beforeEach(() => mem.clear());

async function setup() {
  const c = await api.createClient({ companyName: "Hops Beer", segment: "Bar", contactName: "", contactEmail: "", contactPhone: "", internalNotes: "" });
  const b = await api.createBriefing({ clientId: c.id, title: "Inicial", description: "" });
  const token = readDB().tokens.find((t) => t.briefingId === b.id)!.token;
  return { c, b, token };
}

describe("fluxo completo", () => {
  it("gera token aleatório de 43 caracteres, único por briefing", async () => {
    const { token } = await setup();
    const { token: t2 } = await setup();
    expect(TOKEN_RE.test(token)).toBe(true);
    expect(token).not.toBe(t2);
  });

  it("pendente → em andamento → respondido, com envio único", async () => {
    const { b, token } = await setup();
    const st = () => briefingRows(readDB()).find((r) => r.id === b.id)!.status;
    expect(st()).toBe("pending");
    expect((await api.saveDraft(token, { q01: "Parcial" }, 0)).ok).toBe(true);
    expect(st()).toBe("in_progress");
    expect(await api.submitBriefing(token, { q01: "só um campo" })).toEqual({ ok: false, code: "validation" });
    expect((await api.submitBriefing(token, good())).ok).toBe(true);
    expect(st()).toBe("submitted");
    expect(await api.submitBriefing(token, good())).toEqual({ ok: false, code: "already_submitted" });
    expect(await api.saveDraft(token, { q01: "x" }, 0)).toEqual({ ok: false, code: "already_submitted" });
    expect(readDB().responses[b.id].answers.q01).toBe("A");
  });

  it("revogar e regenerar invalidam o link anterior", async () => {
    const { b, token } = await setup();
    await api.revokeToken(b.id);
    expect(resolveToken(readDB(), token)).toBeNull();
    expect(await api.saveDraft(token, {}, 0)).toEqual({ ok: false, code: "invalid" });
    await api.regenerateToken(b.id);
    const fresh = readDB().tokens.find((t) => t.briefingId === b.id && !t.revokedAt)!.token;
    expect(fresh).not.toBe(token);
    expect(resolveToken(readDB(), fresh)?.briefing.id).toBe(b.id);
    await api.regenerateToken(b.id);
    expect(resolveToken(readDB(), fresh)).toBeNull();
    expect(readDB().tokens.filter((t) => t.briefingId === b.id && !t.revokedAt)).toHaveLength(1);
  });

  it("arquivar bloqueia o link; reabrir libera novo envio; novo briefing não sobrescreve o anterior", async () => {
    const { c, b, token } = await setup();
    await api.submitBriefing(token, good());
    const b2 = await api.createBriefing({ clientId: c.id, title: "Segundo", description: "" });
    const t2 = readDB().tokens.find((t) => t.briefingId === b2.id)!.token;
    await api.submitBriefing(t2, { ...good(), q01: "Outro" });
    expect(readDB().responses[b.id].answers.q01).toBe("A");
    expect(readDB().responses[b2.id].answers.q01).toBe("Outro");
    await api.setBriefingArchived(b.id, true);
    expect(resolveToken(readDB(), token)).toBeNull();
    await api.setBriefingArchived(b.id, false);
    await api.reopenBriefing(b.id);
    expect((await api.submitBriefing(token, { ...good(), q01: "Editado" })).ok).toBe(true);
  });

  it("indicadores refletem os dados reais", async () => {
    const a = await setup(); await setup();
    await api.submitBriefing(a.token, good());
    const o = overview(readDB());
    expect(o).toMatchObject({ totalClients: 2, sent: 2, waiting: 1, answered: 1 });
  });

  it("arquivar cliente não apaga seus briefings", async () => {
    const { c } = await setup();
    await api.setClientArchived(c.id, true);
    expect(readDB().briefings).toHaveLength(1);
    expect(overview(readDB()).totalClients).toBe(0);
  });
});
