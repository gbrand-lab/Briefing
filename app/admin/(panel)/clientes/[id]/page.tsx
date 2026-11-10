"use client";
import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Archive, ArchiveRestore, ArrowLeft, Columns2, FileText, Mail, MessageCircle, Pencil, Phone, Plus, StickyNote } from "lucide-react";
import { toast } from "sonner";
import { BriefingModal, ClientModal } from "@/components/admin/forms";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { StatusBadge, Tag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { ConfirmDialog } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/misc";
import { setClientArchived } from "@/lib/api";
import { briefingRows, type BriefingRow } from "@/lib/selectors";
import { useDB, useHydrated } from "@/lib/store";
import { formatDate, whatsappUrl } from "@/lib/utils";

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const db = useDB();
  const hydrated = useHydrated();
  const [edit, setEdit] = React.useState(false);
  const [newB, setNewB] = React.useState(false);
  const [sel, setSel] = React.useState<string[]>([]);
  const client = db.clients.find((c) => c.id === id);
  const rows = React.useMemo(() => briefingRows(db).filter((b) => b.clientId === id), [db, id]);
  if (!hydrated) return <PageSkeleton />;
  if (!client) return <Card><EmptyState icon={FileText} title="Cliente não encontrado" action={<Button asChild><Link href="/admin/clientes">Voltar aos clientes</Link></Button>} /></Card>;

  const toggle = (bid: string) => setSel((s) => (s.includes(bid) ? s.filter((x) => x !== bid) : s.length >= 2 ? [s[1], bid] : [...s, bid]));
  const wa = whatsappUrl(client.contactPhone, `Olá${client.contactName ? `, ${client.contactName.split(" ")[0]}` : ""}!`);

  return (
    <>
      <Link href="/admin/clientes" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"><ArrowLeft className="size-4" />Clientes</Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold">{client.companyName}</h1>{client.archivedAt && <Tag>Arquivado</Tag>}</div>
          {client.segment && <p className="mt-1 text-sm text-muted">{client.segment}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setEdit(true)}><Pencil />Editar</Button>
          {client.archivedAt
            ? <Button variant="secondary" onClick={async () => { await setClientArchived(client.id, false); toast.success("Cliente restaurado."); }}><ArchiveRestore />Restaurar</Button>
            : <ConfirmDialog trigger={<Button variant="secondary"><Archive />Arquivar</Button>} title="Arquivar cliente?" description="Os briefings e respostas continuam preservados. Você pode restaurar quando quiser." confirmLabel="Arquivar" destructive={false}
                onConfirm={async () => { await setClientArchived(client.id, true); toast.success("Cliente arquivado."); router.push("/admin/clientes"); }} />}
          <Button onClick={() => setNewB(true)} disabled={!!client.archivedAt}><Plus />Novo briefing</Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle>Informações cadastrais</CardTitle></CardHeader>
          <dl className="space-y-4 p-5 text-sm">
            <div><dt className="text-xs text-muted">Responsável</dt><dd className="mt-0.5 font-medium">{client.contactName || "Não informado"}</dd></div>
            <div><dt className="flex items-center gap-1.5 text-xs text-muted"><Mail className="size-3" />E-mail</dt><dd className="mt-0.5 break-all font-medium">{client.contactEmail ? <a className="hover:underline" href={`mailto:${client.contactEmail}`}>{client.contactEmail}</a> : "Não informado"}</dd></div>
            <div><dt className="flex items-center gap-1.5 text-xs text-muted"><Phone className="size-3" />WhatsApp</dt><dd className="mt-0.5 flex items-center gap-2 font-medium">{client.contactPhone || "Não informado"}{wa && <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Abrir conversa no WhatsApp" className="text-success hover:opacity-70"><MessageCircle className="size-4" /></a>}</dd></div>
            <div><dt className="flex items-center gap-1.5 text-xs text-muted"><StickyNote className="size-3" />Observações internas</dt><dd className="mt-0.5 whitespace-pre-wrap">{client.internalNotes || <span className="text-neutral-400">Nenhuma</span>}</dd></div>
            <div className="border-t border-line pt-3 text-xs text-muted">Cadastrado em {formatDate(client.createdAt)}</div>
          </dl>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div><CardTitle>Histórico de briefings</CardTitle><p className="mt-0.5 text-xs text-muted">Mais recentes primeiro. Marque dois respondidos para comparar.</p></div>
            <Button variant="secondary" size="sm" disabled={sel.length !== 2} onClick={() => router.push(`/admin/comparar?a=${sel[0]}&b=${sel[1]}`)}><Columns2 />Comparar{sel.length ? ` (${sel.length}/2)` : ""}</Button>
          </CardHeader>
          {rows.length === 0 ? <EmptyState icon={FileText} title="Nenhum briefing ainda" description="Crie o primeiro briefing para gerar o link do cliente." action={<Button onClick={() => setNewB(true)}><Plus />Novo briefing</Button>} /> : (
            <DataTable<BriefingRow> rows={rows} rowKey={(r) => r.id} columns={[
              { key: "k", header: "", className: "w-10", hideOnCard: true, cell: (r) => r.status === "submitted" ? <input type="checkbox" aria-label={`Selecionar ${r.title} para comparar`} className="size-4 accent-[#D9A928]" checked={sel.includes(r.id)} onChange={() => toggle(r.id)} /> : null },
              { key: "t", header: "Briefing", cell: (r) => <Link href={`/admin/briefings/${r.id}`} className="font-medium hover:underline">{r.title}</Link> },
              { key: "c", header: "Criado em", cell: (r) => formatDate(r.createdAt) },
              { key: "st", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
              { key: "r", header: "Respondido em", cell: (r) => formatDate(r.submittedAt) },
              { key: "v", header: "", className: "text-right", cell: (r) => r.status === "submitted"
                ? <Button asChild variant="secondary" size="sm"><Link href={`/admin/respostas/${r.id}`}>Visualizar</Link></Button>
                : <Button asChild variant="ghost" size="sm"><Link href={`/admin/briefings/${r.id}`}>Gerenciar</Link></Button> },
            ]} />
          )}
        </Card>
      </div>
      <ClientModal open={edit} client={client} onClose={() => setEdit(false)} />
      <BriefingModal open={newB} clients={[client]} defaultClientId={client.id} onClose={() => setNewB(false)} onCreated={(b) => router.push(`/admin/briefings/${b.id}`)} />
    </>
  );
}
