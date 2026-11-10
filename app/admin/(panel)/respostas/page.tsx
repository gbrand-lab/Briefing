"use client";
import * as React from "react";
import Link from "next/link";
import { MessageSquareText, Search } from "lucide-react";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/fields";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { briefingRows, type BriefingRow } from "@/lib/selectors";
import { useDB, useHydrated } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export default function ResponsesPage() {
  const db = useDB();
  const hydrated = useHydrated();
  const [q, setQ] = React.useState("");
  const rows = React.useMemo(() => briefingRows(db).filter((r) => r.submittedAt).sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? "")), [db]);
  if (!hydrated) return <PageSkeleton />;
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const filtered = rows.filter((r) => norm(`${r.title} ${r.client?.companyName ?? ""}`).includes(norm(q.trim())));
  return (
    <>
      <PageHeader title="Respostas" description="Briefings concluídos pelos clientes." />
      <Card>
        <CardBody className="border-b border-line"><div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" /><Input aria-label="Buscar respostas" placeholder="Buscar por cliente ou título…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div></CardBody>
        {filtered.length === 0 ? <EmptyState icon={MessageSquareText} title={rows.length ? "Nada encontrado" : "Nenhuma resposta recebida"} description={rows.length ? "Tente outro termo de busca." : "Assim que um cliente enviar o briefing, as respostas aparecem aqui."} /> : (
          <DataTable<BriefingRow> rows={filtered} rowKey={(r) => r.id} columns={[
            { key: "c", header: "Cliente", cell: (r) => <div><p className="font-medium">{r.client?.companyName}</p><p className="text-xs text-muted">{r.title}</p></div> },
            { key: "s", header: "Briefing enviado em", cell: (r) => formatDate(r.createdAt) },
            { key: "a", header: "Respondido em", cell: (r) => formatDate(r.submittedAt) },
            { key: "st", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
            { key: "x", header: "", className: "text-right", cell: (r) => <Button asChild variant="secondary" size="sm"><Link href={`/admin/respostas/${r.id}`}>Visualizar</Link></Button> },
          ]} />
        )}
      </Card>
    </>
  );
}
