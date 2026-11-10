"use client";
import * as React from "react";
import { CheckCircle2, ChevronDown, Clock, ListChecks, LockKeyhole, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/misc";
import { BRAND } from "@/lib/brand";

export function PortalShell({ company, children, wide }: { company?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line/70 bg-canvas/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-5">
          <Wordmark size="sm" />
          {company && <span className="max-w-[55%] truncate text-sm text-muted">Briefing · <span className="font-medium text-ink">{company}</span></span>}
        </div>
      </header>
      <main className={wide ? "mx-auto w-full max-w-3xl flex-1 px-5" : "mx-auto w-full max-w-2xl flex-1 px-5"}>{children}</main>
      <footer className="px-5 py-8 text-center text-xs text-muted">© {new Date().getFullYear()} GBRAND · Suas respostas são confidenciais e usadas apenas pela nossa equipe.</footer>
    </div>
  );
}

export function PrivacyNote() {
  return (
    <details className="group rounded-lg border border-line bg-white text-sm shadow-soft">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 font-medium">
        <span className="inline-flex items-center gap-2"><LockKeyhole className="size-4 text-gold-700" />Como usamos suas respostas</span>
        <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-2 border-t border-line px-4 py-3 leading-relaxed text-muted">
        <p><strong className="font-semibold text-ink">Finalidade:</strong> planejar e produzir conteúdos (roteiros, vídeos, cards, campanhas e estratégias de posicionamento) para a sua empresa.</p>
        <p><strong className="font-semibold text-ink">Quem recebe:</strong> a {BRAND.name}, responsável pelo tratamento, em {BRAND.address}. Apenas a equipe envolvida no seu projeto acessa as respostas.</p>
        <p><strong className="font-semibold text-ink">Seus direitos (LGPD):</strong> você pode pedir acesso, correção ou eliminação das informações a qualquer momento{BRAND.privacyEmail ? <> pelo e-mail <a className="underline" href={`mailto:${BRAND.privacyEmail}`}>{BRAND.privacyEmail}</a></> : " falando com o seu contato na GBRAND"}.</p>
        <p>Este link é pessoal. Evite compartilhá-lo, pois ele dá acesso ao seu briefing.</p>
      </div>
    </details>
  );
}

export function WelcomeScreen({ company, resume, onStart }: { company: string; resume: boolean; onStart: () => void }) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 py-10 duration-500 sm:py-16">
      <div className="mb-8 h-1 w-14 rounded-full bg-gold" />
      <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-gold-700">GBRAND</p>
      <h1 className="mt-3 text-[2.25rem] font-extrabold leading-[1.08] sm:text-5xl">Vamos conhecer melhor o seu negócio.</h1>
      <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-muted">
        Preparamos algumas perguntas para entender seus objetivos, seus diferenciais e os assuntos mais importantes para sua marca. Suas respostas serão a base para criarmos conteúdos mais estratégicos, autênticos e alinhados ao seu negócio.
      </p>
      <div className="mt-8 rounded-xl border border-line bg-white p-5 shadow-soft">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">Briefing para</p>
        <p className="mt-0.5 font-display text-xl font-bold">{company}</p>
        <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <li className="flex items-center gap-2.5"><Clock className="size-4 text-gold-700" />5 a 10 minutos</li>
          <li className="flex items-center gap-2.5"><ListChecks className="size-4 text-gold-700" />15 perguntas</li>
          <li className="flex items-center gap-2.5"><Target className="size-4 text-gold-700" />Base do planejamento</li>
        </ul>
        <p className="mt-4 border-t border-line pt-4 text-sm text-muted">Suas respostas serão utilizadas no planejamento de conteúdo da sua marca. Você pode pausar e voltar depois: seu progresso fica salvo.</p>
      </div>
      <Button size="lg" className="mt-8 w-full sm:w-auto" onClick={onStart}>{resume ? "Continuar briefing" : "Começar briefing"}</Button>
      <div className="mt-6"><PrivacyNote /></div>
    </div>
  );
}

export function DoneScreen({ company, already }: { company: string; already?: boolean }) {
  return (
    <div className="flex flex-col items-center py-16 text-center sm:py-24">
      <div className="relative mb-8 grid size-24 place-items-center rounded-full bg-gold-50 animate-in zoom-in-50 duration-500">
        <span className="absolute inset-0 rounded-full ring-1 ring-gold/40" />
        <svg viewBox="0 0 24 24" className="size-11 text-gold-700" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path className="draw-check" d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </div>
      <h1 className="text-3xl font-extrabold sm:text-4xl animate-in fade-in slide-in-from-bottom-2 duration-500">{already ? "Briefing já recebido!" : "Briefing recebido!"}</h1>
      <p className="mt-4 max-w-md text-[17px] leading-relaxed text-muted animate-in fade-in duration-700">
        Suas respostas foram enviadas para a equipe GBRAND. Agora temos mais informações para desenvolver conteúdos alinhados ao seu negócio e aos seus objetivos.
      </p>
      {already && <p className="mt-3 text-sm text-muted">Este briefing de <strong className="text-ink">{company}</strong> já foi concluído e não aceita novos envios. Se precisar alterar algo, fale com a nossa equipe.</p>}
      <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-success-soft px-4 py-2 text-sm font-medium text-success"><CheckCircle2 className="size-4" />Pode fechar esta página</div>
    </div>
  );
}

export function UnavailableScreen() {
  return (
    <div className="flex flex-col items-center py-20 text-center sm:py-28">
      <div className="mb-6 grid size-16 place-items-center rounded-full bg-neutral-100 text-muted"><LockKeyhole className="size-7" /></div>
      <h1 className="text-2xl font-extrabold">Este link não está disponível</h1>
      <p className="mt-3 max-w-md text-muted">Ele pode ter sido substituído, cancelado ou digitado de forma incorreta. Peça um novo link à equipe GBRAND para continuar.</p>
    </div>
  );
}
