"use client";
import * as React from "react";
import { Database, Download, FlaskConical, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/misc";
import { exportBackup, resetAll } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { BRIEFING_TEMPLATE as T, QUESTION_COUNT } from "@/lib/briefing-template";
import { downloadText } from "@/lib/csv";
import { loadDemoData } from "@/lib/seed";
import { useDB, useHydrated } from "@/lib/store";

export default function SettingsPage() {
  const hydrated = useHydrated();
  const session = useSession();
  const db = useDB();
  if (!hydrated) return <PageSkeleton />;
  return (
    <>
      <PageHeader title="Configurações" description="Conta, modelo de briefing e dados." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Sua conta</CardTitle></CardHeader>
          <CardBody className="space-y-2 text-sm">
            <p><span className="text-muted">Nome:</span> <strong>{session?.name}</strong></p>
            <p><span className="text-muted">E-mail:</span> <strong>{session?.email}</strong></p>
            <p className="pt-2 text-xs text-muted">Convites e permissões de novos administradores serão habilitados com a autenticação real.</p>
          </CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>Modelo de briefing ativo</CardTitle></CardHeader>
          <CardBody className="space-y-3 text-sm">
            <p><strong>{T.name}</strong> <span className="text-muted">· versão {T.version}</span></p>
            <p className="text-muted">{T.blocks.length} blocos e {QUESTION_COUNT} perguntas, reutilizados em todas as produções.</p>
            <ul className="space-y-1.5 text-muted">{T.blocks.map((b) => <li key={b.id}><span className="font-semibold text-gold-700">0{b.number}</span> {b.title} <span className="text-xs">({b.questions.length})</span></li>)}</ul>
          </CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>Privacidade exibida ao cliente</CardTitle></CardHeader>
          <CardBody className="space-y-1.5 text-sm text-muted"><p>Responsável: <strong className="text-ink">{BRAND.name}</strong></p><p>{BRAND.address}</p><p>Contato de privacidade: {BRAND.privacyEmail || "não configurado (defina NEXT_PUBLIC_PRIVACY_EMAIL)"}</p></CardBody>
        </Card>
        <Card className="border-gold/40">
          <CardHeader><div><CardTitle className="flex items-center gap-2"><Database className="size-4 text-gold-700" />Dados deste navegador</CardTitle><p className="mt-0.5 text-xs text-muted">{db.clients.length} clientes · {db.briefings.length} briefings</p></div></CardHeader>
          <CardBody className="space-y-3">
            <p className="text-sm text-muted">Sem backend, tudo é guardado apenas neste navegador. Links de briefing só abrem neste mesmo navegador até a integração com o servidor.</p>
            <div className="flex flex-wrap gap-2">
              <ConfirmDialog trigger={<Button variant="secondary" size="sm"><FlaskConical />Carregar demonstração</Button>} title="Carregar dados de demonstração?" description="Isso substitui os dados atuais deste navegador por clientes e briefings fictícios." confirmLabel="Carregar" destructive={false}
                onConfirm={() => { loadDemoData(); toast.success("Dados de demonstração carregados."); }} />
              <Button variant="secondary" size="sm" onClick={() => downloadText(`gbrand-briefing-backup-${new Date().toISOString().slice(0, 10)}.json`, exportBackup(), "application/json")}><Download />Baixar backup (JSON)</Button>
              <ConfirmDialog trigger={<Button variant="outlineDanger" size="sm"><Trash2 />Apagar tudo</Button>} title="Apagar todos os dados?" description="Remove clientes, briefings e respostas guardados neste navegador. Não pode ser desfeito — baixe um backup antes."
                confirmLabel="Apagar tudo" onConfirm={() => { resetAll(); toast.success("Dados apagados."); }} />
            </div>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
