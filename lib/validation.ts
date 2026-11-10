import { z } from "zod";
import type { AnswerValue, Answers, Question, SingleAnswer, Template } from "./types";

const SHORT_MAX = 200;
const LONG_MAX = 4000;
const MAX_LINKS = 10;
export const REQUIRED_MSG = "Esta pergunta é obrigatória.";

export function normalizeUrl(raw: string): string {
  const t = raw.trim();
  if (!t) return "";
  if (/^https?:\/\//i.test(t)) return t;
  return /^[^\s@]+\.[^\s@]+$/.test(t) ? `https://${t}` : t;
}
export function isValidUrl(raw: string): boolean {
  try { const u = new URL(raw); return u.protocol === "http:" || u.protocol === "https:"; } catch { return false; }
}

export function emptyValue(q: Question): AnswerValue {
  switch (q.type) {
    case "single_choice": return { value: "" };
    case "multi_choice": return [];
    case "links": return [""];
    default: return "";
  }
}
export function emptyAnswers(t: Template): Answers {
  return Object.fromEntries(t.blocks.flatMap((b) => b.questions.map((q) => [q.id, emptyValue(q)])));
}

export function hasValue(q: Question, v: AnswerValue | undefined): boolean {
  if (v === undefined) return false;
  switch (q.type) {
    case "single_choice": {
      const s = v as SingleAnswer;
      if (!s.value) return false;
      return s.value !== "outro" || !!s.other?.trim();
    }
    case "multi_choice": return (v as string[]).length > 0;
    case "links": return (v as string[]).some((l) => l.trim());
    default: return typeof v === "string" && v.trim().length > 0;
  }
}

/** Limpa espaços, remove links vazios e completa o https:// quando faltar. */
export function normalizeAnswers(t: Template, answers: Answers): Answers {
  const out: Answers = {};
  for (const q of t.blocks.flatMap((b) => b.questions)) {
    const v = answers[q.id] ?? emptyValue(q);
    if (q.type === "short_text" || q.type === "long_text") out[q.id] = String(v).trim();
    else if (q.type === "links") out[q.id] = (v as string[]).map(normalizeUrl).filter(Boolean);
    else if (q.type === "single_choice") {
      const s = v as SingleAnswer;
      out[q.id] = s.value === "outro" ? { value: s.value, other: (s.other ?? "").trim() } : { value: s.value };
    } else out[q.id] = v;
  }
  return out;
}

export function buildSchema(t: Template) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const q of t.blocks.flatMap((b) => b.questions)) {
    switch (q.type) {
      case "short_text": shape[q.id] = z.string().max(q.maxLength ?? SHORT_MAX, `Use no máximo ${q.maxLength ?? SHORT_MAX} caracteres.`); break;
      case "long_text": shape[q.id] = z.string().max(LONG_MAX, `Use no máximo ${LONG_MAX} caracteres.`); break;
      case "single_choice": shape[q.id] = z.object({ value: z.string(), other: z.string().max(SHORT_MAX).optional() }); break;
      case "multi_choice": shape[q.id] = z.array(z.string()); break;
      case "links": shape[q.id] = z.array(z.string().max(500)).max(MAX_LINKS, `Adicione no máximo ${MAX_LINKS} links.`); break;
    }
  }
  return z.object(shape).superRefine((data, ctx) => {
    for (const q of t.blocks.flatMap((b) => b.questions)) {
      const v = data[q.id] as AnswerValue;
      if (q.type === "links") {
        (v as string[]).forEach((raw, i) => {
          const n = normalizeUrl(raw);
          if (n && !isValidUrl(n)) ctx.addIssue({ code: "custom", path: [q.id], message: `Link ${i + 1}: cole o endereço completo (ex.: https://…).` });
        });
      }
      if (q.type === "single_choice") {
        const s = v as SingleAnswer;
        if (s.value && !q.options?.some((o) => o.value === s.value)) ctx.addIssue({ code: "custom", path: [q.id], message: "Opção inválida." });
        if (s.value === "outro" && !s.other?.trim()) ctx.addIssue({ code: "custom", path: [q.id], message: "Conte qual é o outro objetivo." });
      }
      if (q.type === "multi_choice") {
        if ((v as string[]).some((x) => !q.options?.some((o) => o.value === x))) ctx.addIssue({ code: "custom", path: [q.id], message: "Opção inválida." });
      }
      // Erros ficam sempre na raiz do campo (react-hook-form descarta erros aninhados em trigger()).
      // "Outro" sem complemento já recebeu a mensagem específica acima; não duplicar com a genérica.
      const pendingOther = q.type === "single_choice" && (v as SingleAnswer).value === "outro";
      if (q.required && !pendingOther && !hasValue(q, v)) ctx.addIssue({ code: "custom", path: [q.id], message: REQUIRED_MSG });
    }
  });
}

/** Texto simples da resposta (cópia, CSV). Vazio quando não há resposta. */
export function answerToText(q: Question, v: AnswerValue | undefined): string {
  if (!v || !hasValue(q, v)) return "";
  switch (q.type) {
    case "single_choice": {
      const s = v as SingleAnswer;
      const label = q.options?.find((o) => o.value === s.value)?.label ?? s.value;
      return s.value === "outro" && s.other ? `${label}: ${s.other}` : label;
    }
    case "multi_choice": return (v as string[]).map((x) => q.options?.find((o) => o.value === x)?.label ?? x).join("; ");
    case "links": return (v as string[]).filter((l) => l.trim()).join("\n");
    default: return String(v).trim();
  }
}

export function countAnswered(t: Template, answers: Answers) {
  const qs = t.blocks.flatMap((b) => b.questions);
  return { answered: qs.filter((q) => hasValue(q, answers[q.id])).length, total: qs.length };
}
