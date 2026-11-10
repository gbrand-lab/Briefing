import type { Answers, Template } from "./types";
import { answerToText } from "./validation";

/** Evita injeção de fórmulas ao abrir no Excel/Sheets. */
function cell(v: string) {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function briefingToCsv(t: Template, meta: { company: string; title: string; submittedAt: string }, answers: Answers) {
  const rows: string[][] = [
    ["Empresa", meta.company], ["Briefing", meta.title], ["Data de envio", meta.submittedAt], [],
    ["Bloco", "Nº", "Pergunta", "Resposta"],
  ];
  for (const b of t.blocks) for (const q of b.questions) {
    rows.push([`${b.number}. ${b.title}`, String(q.number), q.label, answerToText(q, answers[q.id]) || "Não informado"]);
  }
  return "﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
}

export function downloadText(filename: string, content: string, mime = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function briefingToPlainText(t: Template, meta: { company: string; title: string }, answers: Answers) {
  const out = [`GBRAND — ${meta.company}`, meta.title, ""];
  for (const b of t.blocks) {
    out.push(`## ${b.number}. ${b.title}`);
    for (const q of b.questions) out.push(`${q.number}. ${q.label}`, answerToText(q, answers[q.id]) || "Não informado", "");
  }
  return out.join("\n").trim();
}
