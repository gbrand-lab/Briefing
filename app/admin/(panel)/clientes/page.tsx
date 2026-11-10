"use client";
import * as React from "react";
import Link from "next/link";
import { Archive, ArchiveRestore, Pencil, Plus, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { ClientModal } from "@/components/admin/forms";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { Tag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Input, NativeSelect } from "@/components/ui/fields";
import { ConfirmDialog } from "@/components/ui/modal";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { setClientArchived } from "@/lib/api";
import { clientRows, type ClientRow } from "@/lib/selectors";
import { useDB, useHydrated } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export default function ClientsPage() {
  const db = useDB();
  const hydrated = useHydrated();
  const [q, setQ] = React.useState("");
  const [segment, setSegment] = React.useState("");
  const [showArchived, setShowArchived] = React.useState(false);
  const [modal, setModal] = React.useState<{ open: boolean; client?: ClientRow }>({ open: false });
  const rows = React.useMemo(() => clientRows(db), [db]);
  const segments = React.useMemo(() => [...new Set(rows.map((r) => r.segment).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR")), [rows]);
  if (!hydrated) return <PageSkeleton />;

  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const filtered = rows.filter((r) => (showArchived ? !!r.archivedAt : !r.archivedAt) && (!segment || r.segment === segment) && norm(r.companyName).includes(norm(q.trim())));

  return (
    <>
      <PageHeader title="Clientes" description="Empresas atendidas pela GBRAND." actions={<Button onClick={() => setModal({ open: true })}><Plus />Novo cliente</Button>} />
      <Card>
        <CardBody className="flex flex-wrap items-center gap-3 border-b border-line">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input aria-label="Pesquisar por nome" placeholder="Pesquisar por nome…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <NativeSelect aria-label="Filtrar por segmento" className="w-full sm:w-52" value={segment} onChange={(e) => setSegment(e.target.value)}>
            <option value="">Todos os segmentos</option>{segments.map((s) => <option key={s}>{s}</option>)}
          </NativeSelect>
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" className="size-4 accent-[#D9A928]" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />Arquivados</label>
        </CardBody>
        {filtered.length === 0 ? (
          <EmptyState icon={Users} title={rows.length === 0 ? "Nenhum cliente cadastrado" : "Nenhum cliente encontrado"} description={rows.length === 0 ? "Cadastre a primeira empresa para começar." : "Ajuste a busca ou os filtros."}
            action={rows.length === 0 ? <Button onClick={() => setModal({ open: true })}><Plus />Novo cliente</Button> : undefined} />
        ) : (
          <DataTable<ClientRow> rows={filtered} rowKey={(r) => r.id} columns={[
            { key: "e", header: "Empresa", cell: (r) => <Link href={`/admin/clientes/${r.id}`} className="font-medium hover:underline">{r.companyName}{r.archivedAt && <Tag className="ml-2">Arquivado</Tag>}</Link> },
            { key: "s", header: "Segmento", cell: (r) => r.segment || <span className="text-neutral-400">—</span> },
            { key: "r", header: "Responsável", cell: (r) => r.contactName || <span className="text-neutral-400">—</span> },
            { key: "b", header: "Briefings", className: "tabular-nums", cell: (r) => r.briefingCount },
            { key: "u", header: "Última resposta", cell: (r) => formatDate(r.lastResponseAt) },
            { key: "a", header: "", className: "text-right", cell: (r) => (
              <div className="flex justify-end gap-1.5">
                <Button asChild variant="secondary" size="sm"><Link href={`/admin/clientes/${r.id}`}>Consultar</Link></Button>
                <Button variant="ghost" size="icon" aria-label={`Editar ${r.companyName}`} onClick={() => setModal({ open: true, client: r })}><Pencil /></Button>
                {r.archivedAt
                  ? <Button variant="ghost" size="icon" aria-label="Restaurar" onClick={async () => { await setClientArchived(r.id, false); toast.success("Cliente restaurado."); }}><ArchiveRestore /></Button>
                  : <ConfirmDialog trigger={<Button variant="ghost" size="icon" aria-label={`Arquivar ${r.companyName}`}><Archive /></Button>} title="Arquivar cliente?" description={`${r.companyName} sai da lista principal, mas os briefings e respostas continuam preservados. Você pode restaurar quando quiser.`} confirmLabel="Arquivar" destructive={false}
                      onConfirm={async () => { await setClientArchived(r.id, true); toast.success("Cliente arquivado."); }} />}
              </div>) },
          ]} />
        )}
      </Card>
      <ClientModal open={modal.open} client={modal.client} segments={segments} onClose={() => setModal({ open: false })} />
    </>
  );
}
