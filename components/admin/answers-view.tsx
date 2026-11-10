"use client";
import { Fragment } from "react";
import { ExternalLink } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/misc";
import { BRIEFING_TEMPLATE as T } from "@/lib/briefing-template";
import type { Answers, Question } from "@/lib/types";
import { answerToText } from "@/lib/validation";

export function AnswerBody({ q, answers }: { q: Question; answers: Answers }) {
  const text = answerToText(q, answers[q.id]);
  if (!text) return <p className="text-sm text-neutral-400">Não informado</p>;
  if (q.type === "links") {
    return (
      <ul className="space-y-1.5">
        {text.split("\n").map((l) => (
          <li key={l}><a href={l} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex max-w-full items-center gap-1.5 break-all text-sm font-medium text-gold-700 underline decoration-gold/40 underline-offset-2 hover:text-ink">{l}<ExternalLink className="size-3.5 shrink-0" /></a></li>
        ))}
      </ul>
    );
  }
  if (q.type === "multi_choice") {
    return <div className="flex flex-wrap gap-1.5">{text.split("; ").map((t) => <span key={t} className="rounded-full bg-gold-50 px-3 py-1 text-sm font-medium text-gold-800 ring-1 ring-inset ring-gold-200">{t}</span>)}</div>;
  }
  // React escapa o texto: sem risco de XSS; whitespace-pre-wrap preserva parágrafos e quebras.
  return <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">{text}</p>;
}

export function AnswersView({ answers }: { answers: Answers }) {
  return (
    <div className="space-y-5">
      {T.blocks.map((b) => (
        <Card key={b.id} className="print-card">
          <CardHeader className="bg-neutral-50/60"><CardTitle className="font-sans"><span className="mr-2 text-gold-700">0{b.number}</span>{b.title}</CardTitle></CardHeader>
          <dl className="divide-y divide-line">
            {b.questions.map((q) => (
              <Fragment key={q.id}>
                <div className="group px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-[13px] font-medium text-muted">{q.number}. {q.label}</dt>
                    <span className="no-print opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 max-sm:opacity-100">
                      <CopyButton iconOnly variant="ghost" label="Copiar resposta" okMsg="Resposta copiada!" text={() => answerToText(q, answers[q.id]) || "Não informado"} className="size-7" />
                    </span>
                  </div>
                  <dd className="mt-1.5"><AnswerBody q={q} answers={answers} /></dd>
                </div>
              </Fragment>
            ))}
          </dl>
        </Card>
      ))}
    </div>
  );
}
