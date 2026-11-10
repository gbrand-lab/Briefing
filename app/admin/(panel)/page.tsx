"use client";
import * as React from "react";
import Link from "next/link";
import { Clock, FileCheck2, Hourglass, MessageCircle, Send, Users } from "lucide-react";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { briefingUrl } from "@/components/admin/link-box";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { CopyButton, EmptyState, PageHeader } from "@/components/ui/misc";
import { loadDemoData } from "@/lib/seed";
import { overview, type BriefingRow } from "@/lib/selectors";
import { useDB, useHydrated } from "@/lib/store";
import { cn, daysSince, formatDate, whatsappUrl } from "@/lib/utils";

function Stat({ label, value, hint, icon: Icon, accent }: { label: string; value: number; hint: string; icon: React.ComponentType<{ className?: string }>; accent?: boolean }) {
  return (
    <Card className={cn("p-5 transition-shadow hover:shadow-lift", accent && "border-gold/40")}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span className={cn("grid size-8 place-items-center rounded-lg", accent ? "bg-gold text-ink" : "bg-gold-50 text-gold-700")}><Icon className="size-4" /></span>
      </div>
      <p className="mt-3 font-display text-4xl font-extrabold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </Card>
  );
}

export default function OverviewPage() {
  const db = useDB();
  const hydrated = useHydrated();
  const o = React.useMemo(() => overview(db), [db]);
  if (!hydrated) return <PageSkeleton />;
  const empty = db.clients.length === 0;

  return (
    <>
      <PageHeader title="Visão geral" description="Acompanhe o andamento dos briefings da GBRAND." actions={<Button asChild variant="secondary"><Link href="/admin/briefings">Ver briefings</Link></Button>} />
      {empty ? (
        <Card><EmptyState icon={Users} title="Comece cadastrando o primeiro cliente" description="Depois crie um briefing para gerar o link individual e compartilhar com ele."
          action={<div className="flex flex-wrap justify-center gap-2"><Button asChild><Link href="/admin/clientes">Cadastrar cliente</Link></Button><Button variant="secondary" onClick={() => loadDemoData()}>Carregar dados de demonstração</Button></div>} /></Card>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Total de clientes" value={o.totalClients} hint="Empresas cadastradas" icon={Users} />
            <Stat label="Briefings enviados" value={o.sent} hint="Disponibilizados aos clientes" icon={Send} />
            <Stat label="Aguardando resposta" value={o.waiting} hint="Ainda não finalizados" icon={Hourglass} accent={o.waiting > 0} />
            <Stat label="Briefings respondidos" value={o.answered} hint="Formulários concluídos" icon={FileCheck2} />
          </div>

          <Card>
            <CardHeader><CardTitle>Respostas recentes</CardTitle><Link href="/admin/respostas" className="text-sm font-semibold text-gold-700 hover:text-ink">Ver todas</Link></CardHeader>
            {o.recent.length === 0 ? <EmptyState icon={FileCheck2} title="Nenhuma resposta ainda" description="Quando um cliente concluir o briefing, ele aparece aqui." /> : (
              <DataTable<BriefingRow> rows={o.recent} rowKey={(r) => r.id} columns={[
                { key: "c", header: "Cliente", cell: (r) => <div><p className="font-medium">{r.client?.companyName}</p><p className="text-xs text-muted">{r.title}</p></div> },
                { key: "s", header: "Briefing enviado em", cell: (r) => formatDate(r.createdAt) },
                { key: "a", header: "Respondido em", cell: (r) => formatDate(r.submittedAt) },
                { key: "st", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
                { key: "x", header: "", className: "text-right", cell: (r) => <Button asChild variant="secondary" size="sm"><Link href={`/admin/respostas/${r.id}`}>Visualizar</Link></Button> },
              ]} />
            )}
          </Card>

          <Card>
            <CardHeader><div><CardTitle>Clientes aguardando briefing</CardTitle><p className="mt-0.5 text-xs text-muted">Quem precisa de acompanhamento, do mais antigo ao mais recente.</p></div></CardHeader>
            {o.waitingList.length === 0 ? <EmptyState icon={Clock} title="Tudo em dia" description="Nenhum briefing pendente no momento." /> : (
              <ul className="divide-y divide-line">
                {o.waitingList.map((r) => {
                  const d = daysSince(r.createdAt);
                  const late = d >= 5;
                  const wa = r.client && r.activeToken ? whatsappUrl(r.client.contactPhone, `Olá${r.client.contactName ? `, ${r.client.contactName.split(" ")[0]}` : ""}! Passando para lembrar do briefing da GBRAND. Leva de 5 a 10 minutos: ${briefingUrl(r.activeToken)}`) : null;
                  return (
                    <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
                      <div className="min-w-0 flex-1">
                        <Link href={`/admin/briefings/${r.id}`} className="font-medium hover:underline">{r.client?.companyName}</Link>
                        <p className="truncate text-xs text-muted">{r.title}</p>
                      </div>
                      <StatusBadge status={r.status} />
                      <span className={cn("w-24 text-xs font-medium", late ? "text-danger" : "text-muted")}>{d === 0 ? "criado hoje" : `há ${d} dia${d > 1 ? "s" : ""}`}</span>
                      <div className="flex gap-2">
                        {r.activeToken && <CopyButton text={() => briefingUrl(r.activeToken!)} label="Copiar link" okMsg="Link copiado!" />}
                        {wa && <Button asChild variant="secondary" size="sm"><a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle />Lembrar</a></Button>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
