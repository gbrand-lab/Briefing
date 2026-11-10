"use client";
import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Columns2 } from "lucide-react";
import { AnswerBody } from "@/components/admin/answers-view";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/misc";
import { BRIEFING_TEMPLATE as T } from "@/lib/briefing-template";
import { briefingRows } from "@/lib/selectors";
import { useDB, useHydrated } from "@/lib/store";
import { formatDate } from "@/lib/utils";

function Compare() {
  const sp = useSearchParams();
  const db = useDB();
  const hydrated = useHydrated();
  const rows = React.useMemo(() => briefingRows(db), [db]);
  if (!hydrated) return <PageSkeleton />;
  const a = rows.find((r) => r.id === sp.get("a") && r.response?.submittedAt);
  const b = rows.find((r) => r.id === sp.get("b") && r.response?.submittedAt);
  if (!a || !b) return <Card><EmptyState icon={Columns2} title="Selecione dois briefings respondidos" description="Abra a página de um cliente e marque dois briefings do histórico." action={<Button asChild><Link href="/admin/clientes">Ir para clientes</Link></Button>} /></Card>;
  const [older, newer] = [a, b].sort((x, y) => (x.submittedAt ?? "").localeCompare(y.submittedAt ?? ""));

  return (
    <>
      <Link href={`/admin/clientes/${older.clientId}`} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"><ArrowLeft className="size-4" />{older.client?.companyName}</Link>
      <h1 className="mb-1 text-2xl font-bold">Comparar produções</h1>
      <p className="mb-6 text-sm text-muted">Respostas lado a lado, da mais antiga para a mais recente.</p>
      <div className="sticky top-16 z-10 mb-5 hidden grid-cols-2 gap-4 md:grid">
        {[older, newer].map((r) => <Card key={r.id} className="px-4 py-3"><p className="truncate font-semibold">{r.title}</p><p className="text-xs text-muted">Respondido em {formatDate(r.submittedAt)}</p></Card>)}
      </div>
      <div className="space-y-6">
        {T.blocks.map((blk) => (
          <Card key={blk.id}>
            <CardHeader className="bg-neutral-50/60"><CardTitle className="font-sans"><span className="mr-2 text-gold-700">0{blk.number}</span>{blk.title}</CardTitle></CardHeader>
            <div className="divide-y divide-line">
              {blk.questions.map((q) => (
                <div key={q.id} className="px-5 py-4">
                  <p className="mb-3 text-[13px] font-medium text-muted">{q.number}. {q.label}</p>
                  <div className="grid gap-4 md:grid-cols-2">
                    {[older, newer].map((r) => (
                      <div key={r.id} className="min-w-0 rounded-lg bg-neutral-50/70 p-3"><p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted md:hidden">{r.title}</p><AnswerBody q={q} answers={r.response!.answers} /></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

export default function ComparePage() {
  return <React.Suspense fallback={<PageSkeleton />}><Compare /></React.Suspense>;
}
