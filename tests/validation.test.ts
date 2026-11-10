import { describe, expect, it } from "vitest";
import { BRIEFING_TEMPLATE as T, QUESTION_COUNT } from "@/lib/briefing-template";
import { briefingToCsv } from "@/lib/csv";
import { buildSchema, emptyAnswers, normalizeAnswers, answerToText } from "@/lib/validation";

const schema = buildSchema(T);
const valid = () => ({
  ...emptyAnswers(T),
  q01: "Hops Beer", q02: "Chopes", q04: { value: "vendas" }, q05: "Adultos", q07: "IPA", q08: "Qualidade", q14: "Nenhuma no momento",
});

describe("template", () => {
  it("tem 5 blocos e 15 perguntas", () => { expect(T.blocks).toHaveLength(5); expect(QUESTION_COUNT).toBe(15); });
  it("obrigatórias: 1,2,4,5,7,8,14", () => {
    expect(T.blocks.flatMap((b) => b.questions).filter((q) => q.required).map((q) => q.number)).toEqual([1, 2, 4, 5, 7, 8, 14]);
  });
});

describe("validação", () => {
  it("aceita respostas mínimas válidas (opcionais vazias não bloqueiam)", () => {
    expect(schema.safeParse(normalizeAnswers(T, valid())).success).toBe(true);
  });
  it("rejeita obrigatória vazia", () => {
    const r = schema.safeParse({ ...valid(), q01: "   " });
    expect(r.success).toBe(false);
  });
  it("pergunta 14 aceita 'Nenhuma no momento' mas não vazio", () => {
    expect(schema.safeParse({ ...valid(), q14: "" }).success).toBe(false);
    expect(schema.safeParse({ ...valid(), q14: "Nenhuma no momento" }).success).toBe(true);
  });
  it("'Outro' exige complemento", () => {
    expect(schema.safeParse({ ...valid(), q04: { value: "outro", other: "" } }).success).toBe(false);
    expect(schema.safeParse({ ...valid(), q04: { value: "outro", other: "Educar o mercado" } }).success).toBe(true);
  });
  it("links: completa https://, descarta vazios e rejeita lixo", () => {
    const ok = normalizeAnswers(T, { ...valid(), q11: ["instagram.com/hops", "  ", "https://youtu.be/x"] });
    expect(ok.q11).toEqual(["https://instagram.com/hops", "https://youtu.be/x"]);
    expect(schema.safeParse(ok).success).toBe(true);
    expect(schema.safeParse({ ...valid(), q11: ["javascript:alert(1)"] }).success).toBe(false);
    expect(schema.safeParse({ ...valid(), q11: ["isso não é link"] }).success).toBe(false);
  });
  it("rejeita opção inexistente e texto longo demais", () => {
    expect(schema.safeParse({ ...valid(), q12: ["hack"] }).success).toBe(false);
    expect(schema.safeParse({ ...valid(), q02: "x".repeat(4001) }).success).toBe(false);
  });
  it("converte respostas em texto legível", () => {
    const q12 = T.blocks[3].questions[0];
    expect(answerToText(q12, ["profissional", "comercial"])).toBe("Profissional e institucional; Comercial e objetiva");
  });
});

describe("CSV", () => {
  it("neutraliza injeção de fórmula, escapa aspas e inclui 'Não informado'", () => {
    const csv = briefingToCsv(T, { company: "X", title: "T", submittedAt: "hoje" }, { ...valid(), q01: "=HYPERLINK(\"http://x\")", q02: 'diz "oi"' });
    expect(csv).toContain(`"'=HYPERLINK(""http://x"")"`);
    expect(csv).toContain('"diz ""oi"""');
    expect(csv).toContain("Não informado");
    expect(csv.startsWith("﻿")).toBe(true);
  });
});
