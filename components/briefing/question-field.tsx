"use client";
import { Controller, type Control } from "react-hook-form";
import { Check, Plus, X } from "lucide-react";
import { AutoTextarea, FieldError, Input } from "@/components/ui/fields";
import type { Answers, Question, SingleAnswer } from "@/lib/types";
import { cn } from "@/lib/utils";
import { isValidUrl, normalizeUrl } from "@/lib/validation";

/** Extrai a primeira mensagem de erro de um erro (possivelmente aninhado) do react-hook-form. */
export function errMsg(e: unknown): string | undefined {
  if (!e || typeof e !== "object") return undefined;
  const o = e as { message?: unknown } & Record<string, unknown>;
  if (typeof o.message === "string" && o.message) return o.message;
  for (const v of Object.values(o)) { const m = errMsg(v); if (m) return m; }
  return undefined;
}

export function QuestionField({ q, control }: { q: Question; control: Control<Answers> }) {
  const eid = `err-${q.id}`;
  return (
    <section id={`field-${q.id}`} className="scroll-mt-24">
      <div className="mb-3 flex gap-3">
        <span className="mt-0.5 grid h-6 min-w-6 place-items-center rounded-md bg-gold-50 px-1.5 text-xs font-bold tabular-nums text-gold-700">{String(q.number).padStart(2, "0")}</span>
        <div>
          <h3 id={`label-${q.id}`} className="font-sans text-[17px] font-semibold leading-snug">
            {q.label}{q.required ? <span className="ml-1 text-danger" aria-label="obrigatória" title="Obrigatória">*</span> : <span className="ml-2 align-middle text-xs font-normal text-muted">opcional</span>}
          </h3>
          {q.helper && <p className="mt-1 text-sm text-muted">{q.helper}</p>}
        </div>
      </div>
      <Controller control={control} name={q.id} render={({ field, fieldState }) => {
        const msg = errMsg(fieldState.error);
        const invalid = !!msg;
        switch (q.type) {
          case "short_text":
            return (<>
              <Input aria-labelledby={`label-${q.id}`} aria-describedby={invalid ? eid : undefined} invalid={invalid} placeholder={q.placeholder} maxLength={q.maxLength ?? 200}
                enterKeyHint="next" autoComplete="off" name={field.name} ref={field.ref} onBlur={field.onBlur} value={String(field.value ?? "")} onChange={(e) => field.onChange(e.target.value)} />
              <FieldError id={eid}>{msg}</FieldError></>);
          case "long_text": {
            const val = String(field.value ?? "");
            return (<>
              <AutoTextarea aria-labelledby={`label-${q.id}`} aria-describedby={invalid ? eid : undefined} invalid={invalid} placeholder={q.placeholder ?? "Escreva aqui…"} maxLength={4000}
                name={field.name} ref={field.ref} onBlur={field.onBlur} value={val} onChange={(e) => field.onChange(e.target.value)} />
              <div className="mt-1.5 flex flex-wrap items-start justify-between gap-2">
                <div className="flex-1"><FieldError id={eid}>{msg}</FieldError></div>
                {val.length > 3200 && <span className="text-xs tabular-nums text-muted">{val.length}/4000</span>}
              </div>
              {q.quickAnswers && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {q.quickAnswers.map((a) => (
                    <button key={a} type="button" onClick={() => field.onChange(a)}
                      className="rounded-full border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-soft transition-colors hover:border-gold hover:bg-gold-50">{a}</button>
                  ))}
                </div>
              )}</>);
          }
          case "single_choice": {
            const v = (field.value as SingleAnswer) ?? { value: "" };
            const otherErr = v.value === "outro" ? msg : undefined;
            return (<div role="radiogroup" aria-labelledby={`label-${q.id}`}>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options?.map((o) => {
                  const on = v.value === o.value;
                  return (
                    <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => field.onChange({ value: o.value, other: o.value === "outro" ? v.other ?? "" : undefined })}
                      className={cn("flex min-h-12 items-center gap-3 rounded-lg border bg-white px-4 py-3 text-left text-[15px] shadow-soft transition-all",
                        on ? "border-gold bg-gold-50 ring-1 ring-gold" : "border-line hover:border-neutral-300")}>
                      <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border", on ? "border-gold bg-gold" : "border-neutral-300")}>{on && <span className="size-2 rounded-full bg-ink" />}</span>
                      {o.label}
                    </button>
                  );
                })}
              </div>
              {q.allowOther && v.value === "outro" && (
                <div className="mt-3 animate-in fade-in slide-in-from-top-1">
                  <Input placeholder="Qual?" aria-label="Descreva o outro objetivo" invalid={!!otherErr} maxLength={200} autoFocus value={v.other ?? ""} onChange={(e) => field.onChange({ value: "outro", other: e.target.value })} />
                  <FieldError>{otherErr}</FieldError>
                </div>
              )}
              {!otherErr && <FieldError id={eid}>{msg}</FieldError>}
            </div>);
          }
          case "multi_choice": {
            const v = (field.value as string[]) ?? [];
            return (<div role="group" aria-labelledby={`label-${q.id}`}>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options?.map((o) => {
                  const on = v.includes(o.value);
                  return (
                    <button key={o.value} type="button" aria-pressed={on} onClick={() => field.onChange(on ? v.filter((x) => x !== o.value) : [...v, o.value])}
                      className={cn("flex min-h-12 items-center gap-3 rounded-lg border bg-white px-4 py-3 text-left text-[15px] shadow-soft transition-all",
                        on ? "border-gold bg-gold-50 ring-1 ring-gold" : "border-line hover:border-neutral-300")}>
                      <span className={cn("grid size-5 shrink-0 place-items-center rounded-md border", on ? "border-gold bg-gold text-ink" : "border-neutral-300")}>{on && <Check className="size-3.5" strokeWidth={3} />}</span>
                      {o.label}
                    </button>
                  );
                })}
              </div>
              <FieldError id={eid}>{msg}</FieldError>
            </div>);
          }
          case "links": {
            const v = (field.value as string[])?.length ? (field.value as string[]) : [""];
            return (<div>
              <ul className="space-y-2">
                {v.map((link, i) => {
                  const bad = invalid && !!link.trim() && !isValidUrl(normalizeUrl(link));
                  return (
                    <li key={i}>
                      <div className="flex gap-2">
                        <Input type="url" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-label={`Link de referência ${i + 1}`} invalid={bad} placeholder={q.placeholder} value={link}
                          onChange={(e) => field.onChange(v.map((x, j) => (j === i ? e.target.value : x)))} onBlur={field.onBlur} />
                        {v.length > 1 && (
                          <button type="button" aria-label={`Remover link ${i + 1}`} onClick={() => field.onChange(v.filter((_, j) => j !== i))}
                            className="grid size-[42px] shrink-0 place-items-center rounded-lg border border-line bg-white text-muted shadow-soft hover:border-danger/40 hover:text-danger"><X className="size-4" /></button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {v.length < 10 && (
                <button type="button" onClick={() => field.onChange([...v, ""])} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 hover:text-ink">
                  <Plus className="size-4" />Adicionar outro link
                </button>
              )}
              <FieldError id={eid}>{msg}</FieldError>
            </div>);
          }
        }
      }} />
    </section>
  );
}
