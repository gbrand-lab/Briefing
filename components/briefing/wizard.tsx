"use client";
import * as React from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, CloudOff, Pencil, Send, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { saveDraft, submitBriefing } from "@/lib/api";
import { BRIEFING_TEMPLATE as T } from "@/lib/briefing-template";
import type { Answers, BriefingResponse } from "@/lib/types";
import { cn } from "@/lib/utils";
import { answerToText, buildSchema, countAnswered, emptyAnswers, normalizeAnswers } from "@/lib/validation";
import { PrivacyNote, WelcomeScreen } from "./screens";
import { QuestionField } from "./question-field";

const schema = buildSchema(T);

function useOnline() {
  const [on, setOn] = React.useState(true);
  React.useEffect(() => {
    setOn(navigator.onLine);
    const a = () => setOn(true), b = () => setOn(false);
    window.addEventListener("online", a); window.addEventListener("offline", b);
    return () => { window.removeEventListener("online", a); window.removeEventListener("offline", b); };
  }, []);
  return on;
}

export function Wizard({ token, company, initial, onSubmitted }: { token: string; company: string; initial?: BriefingResponse; onSubmitted: () => void }) {
  const hadDraft = !!initial && Object.keys(initial.answers).length > 0;
  const [phase, setPhase] = React.useState<"welcome" | "form" | "review">("welcome");
  const [step, setStep] = React.useState(Math.min(initial?.step ?? 0, T.blocks.length - 1));
  const [submitting, setSubmitting] = React.useState(false);
  const [savedAt, setSavedAt] = React.useState<Date | null>(null);
  const [saveError, setSaveError] = React.useState(false);
  const online = useOnline();
  const submitLock = React.useRef(false);
  const stepRef = React.useRef(step);
  stepRef.current = step;

  const form = useForm<Answers>({
    defaultValues: { ...emptyAnswers(T), ...(initial?.answers ?? {}) },
    resolver: zodResolver(schema) as unknown as Resolver<Answers>,
    mode: "onTouched",
  });

  const persist = React.useCallback(async () => {
    try {
      const r = await saveDraft(token, form.getValues(), stepRef.current);
      if (r.ok) { setSavedAt(new Date()); setSaveError(false); }
    } catch { setSaveError(true); }
  }, [token, form]);

  // Autosave com debounce a cada alteração.
  React.useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const sub = form.watch(() => { clearTimeout(t); t = setTimeout(persist, 600); });
    return () => { clearTimeout(t); sub.unsubscribe(); };
  }, [form, persist]);

  React.useEffect(() => { if (phase !== "welcome") window.scrollTo({ top: 0, behavior: "smooth" }); }, [step, phase]);

  const block = T.blocks[step];
  const total = T.blocks.length;

  async function goNext() {
    const ids = block.questions.map((q) => q.id);
    const ok = await form.trigger(ids);
    if (!ok) {
      const first = ids.find((id) => form.getFieldState(id, form.formState).error);
      if (first) document.getElementById(`field-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (step < total - 1) { setStep(step + 1); void persist(); } else { setPhase("review"); void persist(); }
  }
  function goBack() {
    if (phase === "review") { setPhase("form"); return; }
    if (step > 0) setStep(step - 1); else setPhase("welcome");
  }

  async function onSend() {
    if (submitLock.current) return; // proteção contra duplo clique
    if (!online) { toast.error("Você está sem conexão. Reconecte-se para enviar — suas respostas continuam salvas."); return; }
    const ok = await form.trigger();
    if (!ok) {
      const errs = form.formState.errors;
      const bad = T.blocks.findIndex((b) => b.questions.some((q) => errs[q.id]));
      toast.error("Faltam algumas respostas obrigatórias. Vamos completar?");
      if (bad >= 0) { setStep(bad); setPhase("form"); }
      return;
    }
    submitLock.current = true; setSubmitting(true);
    try {
      const r = await submitBriefing(token, normalizeAnswers(T, form.getValues()));
      if (r.ok || r.code === "already_submitted") onSubmitted();
      else if (r.code === "invalid") toast.error("Este link não está mais ativo. Fale com a equipe GBRAND.");
      else toast.error("Revise as respostas destacadas e tente novamente.");
    } catch {
      toast.error("Não conseguimos enviar agora. Suas respostas estão salvas — tente de novo em instantes.");
    } finally { submitLock.current = false; setSubmitting(false); }
  }

  if (phase === "welcome") {
    return <WelcomeScreen company={company} resume={hadDraft} onStart={() => setPhase("form")} />;
  }

  const answers = form.watch();
  const { answered, total: qTotal } = countAnswered(T, answers);

  return (
    <form onSubmit={(e) => { e.preventDefault(); phase === "review" ? onSend() : goNext(); }} noValidate className="pb-28 pt-6 sm:pb-12 sm:pt-10">
      {!online && (
        <div role="status" className="mb-5 flex items-start gap-2.5 rounded-lg border border-gold-200 bg-gold-50 px-4 py-3 text-sm text-gold-800">
          <CloudOff className="mt-0.5 size-4 shrink-0" />Sem conexão. Você pode continuar respondendo — o envio será liberado quando a internet voltar.
        </div>
      )}
      {/* Progresso */}
      <div className="mb-8">
        <div className="mb-3 flex items-baseline justify-between gap-3 text-sm">
          <p className="font-semibold">{phase === "review" ? "Revisão final" : <>Etapa {step + 1} de {total}<span className="font-normal text-muted"> · {block.title}</span></>}</p>
          <p className="text-xs text-muted">{answered}/{qTotal} respondidas</p>
        </div>
        <div className="flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={phase === "review" ? total : step + 1} aria-label="Progresso do briefing">
          {T.blocks.map((b, i) => (
            <div key={b.id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-200">
              <div className={cn("h-full rounded-full bg-gold transition-all duration-500", phase === "review" || i < step ? "w-full" : i === step ? "w-1/2" : "w-0")} />
            </div>
          ))}
        </div>
        <p className="mt-2 h-4 text-xs text-muted" aria-live="polite">
          {saveError ? "Não foi possível salvar automaticamente." : savedAt ? <span className="inline-flex items-center gap-1"><Check className="size-3 text-success" />Progresso salvo às {savedAt.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span> : ""}
        </p>
      </div>

      {phase === "form" ? (
        <div key={block.id} className="animate-in fade-in slide-in-from-right-3 duration-300">
          <h2 className="text-2xl font-extrabold sm:text-3xl">{block.title}</h2>
          <p className="mt-1.5 text-muted">{block.description}</p>
          <div className="mt-8 space-y-9">{block.questions.map((q) => <QuestionField key={q.id} q={q} control={form.control} />)}</div>
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-right-3 duration-300">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Revise suas respostas</h2>
          <p className="mt-1.5 text-muted">Confira antes de enviar. Depois do envio, o briefing não poderá ser alterado por aqui.</p>
          <div className="mt-6 space-y-4">
            {T.blocks.map((b, i) => (
              <section key={b.id} className="rounded-xl border border-line bg-white shadow-soft">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <h3 className="font-sans text-sm font-semibold">{b.number}. {b.title}</h3>
                  <button type="button" onClick={() => { setStep(i); setPhase("form"); }} className="inline-flex items-center gap-1 text-sm font-semibold text-gold-700 hover:text-ink"><Pencil className="size-3.5" />Editar</button>
                </div>
                <dl className="divide-y divide-line">
                  {b.questions.map((q) => {
                    const txt = answerToText(q, answers[q.id]);
                    return (
                      <div key={q.id} className="px-4 py-3">
                        <dt className="text-[13px] text-muted">{q.number}. {q.label}</dt>
                        <dd className={cn("mt-1 whitespace-pre-wrap break-words text-[15px]", !txt && "text-neutral-400")}>{txt || "Não informado"}</dd>
                      </div>
                    );
                  })}
                </dl>
              </section>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted">Ao enviar, você autoriza a GBRAND a usar estas informações para planejar e produzir os conteúdos da sua empresa.</p>
          <div className="mt-3"><PrivacyNote /></div>
        </div>
      )}

      {/* Barra de ações: fixa no celular */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-canvas/95 px-5 pt-3 backdrop-blur sm:static sm:mt-10 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <Button type="button" variant="ghost" size="lg" onClick={goBack}><ArrowLeft />Voltar</Button>
          {phase === "review"
            ? <Button type="submit" size="lg" loading={submitting} className="flex-1 sm:flex-none"><Send />Enviar briefing</Button>
            : <Button type="submit" size="lg" className="flex-1 sm:flex-none">{step === total - 1 ? "Revisar" : "Continuar"}<ArrowRight /></Button>}
        </div>
      </div>
    </form>
  );
}

