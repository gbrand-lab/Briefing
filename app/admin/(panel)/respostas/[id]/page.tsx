"use client";
import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ClipboardCopy, Download, FileText, Printer, StickyNote } from "lucide-react";
import { toast } from "sonner";
import { AnswersView } from "@/components/admin/answers-view";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { AutoTextarea } from "@/components/ui/fields";
import { copyText, EmptyState, Wordmark } from "@/components/ui/misc";
import { addNote } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { BRIEFING_TEMPLATE as T } from "@/lib/briefing-template";
import { briefingToCsv, briefingToPlainText, downloadText, slugify } from "@/lib/csv";
import { briefingRows } from "@/lib/selectors";
import { useDB, useHydrated } from "@/lib/store";
import { formatDate, formatDateTime } from "@/lib/utils";

export default function ResponseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const db = useDB();
  const hydrated = useHydrated();
  const session = useSession();
  const [note, setNote] = React.useState("");
  const row = React.useMemo(() => briefingRows(db).find((r) => r.id === id), [db, id]);
  const notes = React.useMemo(() => db.notes.filter((n) => n.briefingId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [db, id]);
  if (!hydrated) return <PageSkeleton />;
  if (!row || !row.response?.submittedAt) {
    return <Card><EmptyState icon={FileText} title="Resposta não disponível" description="Este briefing ainda não foi respondido ou não existe." action={<Button asChild><Link href="/admin/respostas">Voltar às respostas</Link></Button>} /></Card>;
  }
  const company = row.client?.companyName ?? "Cliente";
  const answers = row.response.answers;

  return (
    <>
      {/* Cabeçalho exclusivo da impressão */}
      <div className="print-only mb-6 border-b border-neutral-300 pb-4">
        <Wordmark size="md" />
        <h1 className="mt-3 text-2xl font-bold">{company}</h1>
        <p className="text-sm">{row.title} · Enviado em {formatDate(row.submittedAt)}</p>
      </div>

      <Link href="/admin/respostas" className="no-print mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"><ArrowLeft className="size-4" />Respostas</Link>
      <div className="no-print mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold">{company}</h1><StatusBadge status={row.status} /></div>
          <p className="mt-1 text-sm text-muted">{row.title} · enviado em {formatDateTime(row.submittedAt)} · <Link className="font-medium text-ink hover:underline" href={`/admin/briefings/${row.id}`}>gerenciar briefing</Link></p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => copyText(briefingToPlainText(T, { company, title: row.title }, answers), "Briefing completo copiado!")}><ClipboardCopy />Copiar tudo</Button>
          <Button variant="secondary" onClick={() => downloadText(`briefing-${slugify(company)}-${slugify(row.title)}.csv`, briefingToCsv(T, { company, title: row.title, submittedAt: formatDateTime(row.submittedAt) }, answers))}><Download />Exportar CSV</Button>
          <Button onClick={() => window.print()}><Printer />Imprimir / PDF</Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <AnswersView answers={answers} />
        <aside className="no-print space-y-4 xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader><div><CardTitle className="flex items-center gap-2"><StickyNote className="size-4 text-gold-700" />Observações internas</CardTitle><p className="mt-0.5 text-xs text-muted">Visíveis só para a equipe GBRAND.</p></div></CardHeader>
            <CardBody className="space-y-3">
              <AutoTextarea aria-label="Nova observação" minRows={3} placeholder="Escreva uma observação…" value={note} onChange={(e) => setNote(e.target.value)} maxLength={4000} />
              <Button size="sm" className="w-full" disabled={!note.trim()} onClick={async () => { await addNote(row.id, session?.name ?? "Equipe", note); setNote(""); toast.success("Observação adicionada."); }}>Adicionar observação</Button>
              {notes.length > 0 && (
                <ul className="space-y-3 border-t border-line pt-3">
                  {notes.map((n) => (
                    <li key={n.id} className="rounded-lg bg-neutral-50 p-3 text-sm"><p className="whitespace-pre-wrap break-words">{n.text}</p><p className="mt-1.5 text-xs text-muted">{n.author} · {formatDateTime(n.createdAt)}</p></li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </aside>
      </div>
    </>
  );
}
