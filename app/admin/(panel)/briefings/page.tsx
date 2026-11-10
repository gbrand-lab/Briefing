"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, FileText, Plus, Search } from "lucide-react";
import { BriefingModal } from "@/components/admin/forms";
import { briefingUrl } from "@/components/admin/link-box";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Input, NativeSelect } from "@/components/ui/fields";
import { CopyButton, EmptyState, PageHeader } from "@/components/ui/misc";
import { briefingRows, STATUS_LABEL, type BriefingRow } from "@/lib/selectors";
import { useDB, useHydrated } from "@/lib/store";
import type { BriefingStatus } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function BriefingsPage() {
  const router = useRouter();
  const db = useDB();
  const hydrated = useHydrated();
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState<"" | BriefingStatus>("");
  const [open, setOpen] = React.useState(false);
  const rows = React.useMemo(() => briefingRows(db), [db]);
  if (!hydrated) return <PageSkeleton />;
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const filtered = rows.filter((r) => (!status || r.status === status) && norm(`${r.title} ${r.client?.companyName ?? ""}`).includes(norm(q.trim())));
  const activeClients = db.clients.filter((c) => !c.archivedAt);

  return (
    <>
      <PageHeader title="Briefings" description="Crie, compartilhe e acompanhe os formulários dos clientes." actions={<Button onClick={() => setOpen(true)} disabled={activeClients.length === 0}><Plus />Novo briefing</Button>} />
      <Card>
        <CardBody className="flex flex-wrap items-center gap-3 border-b border-line">
          <div className="relative min-w-[200px] flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" /><Input aria-label="Buscar briefing" placeholder="Buscar por cliente ou título…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <NativeSelect aria-label="Filtrar por status" className="w-full sm:w-52" value={status} onChange={(e) => setStatus(e.target.value as BriefingStatus | "")}>
            <option value="">Todos os status</option>{(Object.keys(STATUS_LABEL) as BriefingStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </NativeSelect>
        </CardBody>
        {filtered.length === 0 ? (
          <EmptyState icon={FileText} title={rows.length === 0 ? "Nenhum briefing criado" : "Nada encontrado"} description={rows.length === 0 ? (activeClients.length === 0 ? "Cadastre um cliente primeiro." : "Crie um briefing para gerar o link do cliente.") : "Ajuste a busca ou o filtro de status."}
            action={rows.length === 0 ? (activeClients.length === 0 ? <Button asChild><Link href="/admin/clientes">Ir para clientes</Link></Button> : <Button onClick={() => setOpen(true)}><Plus />Novo briefing</Button>) : undefined} />
        ) : (
          <DataTable<BriefingRow> rows={filtered} rowKey={(r) => r.id} columns={[
            { key: "t", header: "Briefing", cell: (r) => <div><Link href={`/admin/briefings/${r.id}`} className="font-medium hover:underline">{r.title}</Link><p className="text-xs text-muted">{r.client?.companyName}</p></div> },
            { key: "c", header: "Criado em", cell: (r) => formatDate(r.createdAt) },
            { key: "st", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
            { key: "r", header: "Respondido em", cell: (r) => formatDate(r.submittedAt) },
            { key: "a", header: "", className: "text-right", cell: (r) => (
              <div className="flex justify-end gap-1.5">
                {r.activeToken && !r.archivedAt && <><CopyButton iconOnly variant="ghost" label="Copiar link" okMsg="Link copiado!" text={() => briefingUrl(r.activeToken!)} />
                  <Button asChild variant="ghost" size="icon"><a href={briefingUrl(r.activeToken)} target="_blank" rel="noopener noreferrer" aria-label="Abrir formulário"><ExternalLink /></a></Button></>}
                <Button asChild variant="secondary" size="sm"><Link href={r.status === "submitted" ? `/admin/respostas/${r.id}` : `/admin/briefings/${r.id}`}>{r.status === "submitted" ? "Respostas" : "Gerenciar"}</Link></Button>
              </div>) },
          ]} />
        )}
      </Card>
      <BriefingModal open={open} clients={activeClients} onClose={() => setOpen(false)} onCreated={(b) => router.push(`/admin/briefings/${b.id}`)} />
    </>
  );
}
