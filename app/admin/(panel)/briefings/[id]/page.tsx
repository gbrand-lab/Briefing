"use client";
import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Archive, ArchiveRestore, ArrowLeft, Ban, FileText, Link2Off, MessageSquareText, Plus, RefreshCcw, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { BriefingModal } from "@/components/admin/forms";
import { LinkBox } from "@/components/admin/link-box";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/misc";
import { regenerateToken, reopenBriefing, revokeToken, setBriefingArchived } from "@/lib/api";
import { BRIEFING_TEMPLATE as T } from "@/lib/briefing-template";
import { briefingRows } from "@/lib/selectors";
import { useDB, useHydrated } from "@/lib/store";
import { formatDateTime } from "@/lib/utils";
import { countAnswered } from "@/lib/validation";

export default function BriefingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const db = useDB();
  const hydrated = useHydrated();
  const [newB, setNewB] = React.useState(false);
  const row = React.useMemo(() => briefingRows(db).find((r) => r.id === id), [db, id]);
  if (!hydrated) return <PageSkeleton />;
  if (!row) return <Card><EmptyState icon={FileText} title="Briefing não encontrado" action={<Button asChild><Link href="/admin/briefings">Voltar aos briefings</Link></Button>} /></Card>;

  const { answered, total } = countAnswered(T, row.response?.answers ?? {});
  const submitted = row.status === "submitted";
  const archived = row.status === "archived";

  return (
    <>
      <Link href="/admin/briefings" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"><ArrowLeft className="size-4" />Briefings</Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold">{row.title}</h1><StatusBadge status={row.status} /></div>
          <p className="mt-1 text-sm text-muted">{row.client ? <Link className="font-medium text-ink hover:underline" href={`/admin/clientes/${row.client.id}`}>{row.client.companyName}</Link> : "Cliente removido"} · criado em {formatDateTime(row.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {submitted && <Button asChild><Link href={`/admin/respostas/${row.id}`}><MessageSquareText />Consultar respostas</Link></Button>}
          <Button variant="secondary" onClick={() => setNewB(true)}><Plus />Novo briefing p/ este cliente</Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader><div><CardTitle>Link do cliente</CardTitle><p className="mt-0.5 text-xs text-muted">Cada link é individual e funciona como credencial deste briefing. Compartilhe apenas com o cliente.</p></div></CardHeader>
            <CardBody className="space-y-4">
              {archived ? <p className="rounded-lg bg-neutral-50 px-4 py-3 text-sm text-muted">Briefing arquivado: o link não aceita acessos. Restaure para reativar.</p>
                : row.activeToken ? <LinkBox token={row.activeToken} />
                : <p className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">O acesso está revogado. Gere um novo link para que o cliente possa responder.</p>}
              {!archived && (
                <div className="flex flex-wrap gap-2 border-t border-line pt-4">
                  <ConfirmDialog trigger={<Button variant="secondary" size="sm"><RefreshCcw />{row.activeToken ? "Gerar novo link" : "Gerar link"}</Button>} title="Gerar novo link?" description="O link atual deixa de funcionar imediatamente. Quem tiver o endereço antigo verá a página de link indisponível."
                    confirmLabel="Gerar novo link" onConfirm={async () => { await regenerateToken(row.id); toast.success("Novo link gerado. O anterior foi invalidado."); }} destructive={!!row.activeToken} />
                  {row.activeToken && <ConfirmDialog trigger={<Button variant="outlineDanger" size="sm"><Link2Off />Revogar acesso</Button>} title="Revogar acesso ao link?" description="O cliente não conseguirá mais abrir este formulário até que você gere um novo link."
                    confirmLabel="Revogar" onConfirm={async () => { await revokeToken(row.id); toast.success("Acesso revogado."); }} />}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader><CardTitle>Andamento</CardTitle></CardHeader>
            <CardBody className="space-y-4">
              <div>
                <div className="mb-2 flex justify-between text-sm"><span className="text-muted">Perguntas respondidas</span><span className="font-semibold tabular-nums">{answered}/{total}</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-neutral-200"><div className="h-full rounded-full bg-gold transition-all" style={{ width: `${(answered / total) * 100}%` }} /></div>
              </div>
              <ol className="space-y-3 text-sm">
                <li className="flex justify-between"><span className="text-muted">Briefing criado</span><span>{formatDateTime(row.createdAt)}</span></li>
                <li className="flex justify-between"><span className="text-muted">Último salvamento do cliente</span><span>{row.response ? formatDateTime(row.response.updatedAt) : "—"}</span></li>
                <li className="flex justify-between"><span className="text-muted">Resposta enviada</span><span>{formatDateTime(row.submittedAt)}</span></li>
              </ol>
              {row.status === "in_progress" && <p className="rounded-lg bg-gold-50 px-4 py-3 text-xs text-gold-800">O cliente iniciou o preenchimento mas ainda não enviou. As respostas parciais só ficam visíveis após o envio.</p>}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle>Descrição interna</CardTitle></CardHeader>
            <CardBody className="text-sm">{row.description ? <p className="whitespace-pre-wrap">{row.description}</p> : <p className="text-neutral-400">Sem descrição.</p>}</CardBody>
          </Card>
          <Card>
            <CardHeader><CardTitle>Ações</CardTitle></CardHeader>
            <CardBody className="flex flex-col gap-2">
              {submitted && (
                <ConfirmDialog trigger={<Button variant="secondary" className="justify-start"><RotateCcw />Reabrir para edição</Button>} title="Reabrir briefing?" description="O cliente poderá editar e reenviar as respostas pelo mesmo link. As respostas atuais são mantidas."
                  confirmLabel="Reabrir" destructive={false} onConfirm={async () => { await reopenBriefing(row.id); toast.success("Briefing reaberto."); }} />
              )}
              {archived
                ? <Button variant="secondary" className="justify-start" onClick={async () => { await setBriefingArchived(row.id, false); toast.success("Briefing restaurado."); }}><ArchiveRestore />Restaurar briefing</Button>
                : <ConfirmDialog trigger={<Button variant="secondary" className="justify-start"><Archive />Arquivar briefing</Button>} title="Arquivar briefing?" description="O link deixa de funcionar e o briefing sai das listas ativas. As respostas continuam guardadas e você pode restaurar depois."
                    confirmLabel="Arquivar" destructive={false} onConfirm={async () => { await setBriefingArchived(row.id, true); toast.success("Briefing arquivado."); router.push("/admin/briefings"); }} />}
              {!submitted && !archived && <p className="flex items-start gap-2 pt-1 text-xs text-muted"><Ban className="mt-0.5 size-3.5 shrink-0" />Após o envio, o formulário é bloqueado. Reabrir é uma ação sua.</p>}
            </CardBody>
          </Card>
        </div>
      </div>
      {row.client && <BriefingModal open={newB} clients={[row.client]} defaultClientId={row.client.id} onClose={() => setNewB(false)} onCreated={(b) => router.push(`/admin/briefings/${b.id}`)} />}
    </>
  );
}
