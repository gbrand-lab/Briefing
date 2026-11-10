"use client";
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AutoTextarea, FieldError, Input, Label, NativeSelect } from "@/components/ui/fields";
import { Modal } from "@/components/ui/modal";
import { createBriefing, createClient, updateClient, type ClientInput } from "@/lib/api";
import type { Briefing, Client } from "@/lib/types";

const blank: ClientInput = { companyName: "", segment: "", contactName: "", contactEmail: "", contactPhone: "", internalNotes: "" };

export function ClientModal({ open, onClose, client, segments = [], onSaved }: { open: boolean; onClose: () => void; client?: Client; segments?: string[]; onSaved?: (c: Client | undefined) => void }) {
  const [v, setV] = React.useState<ClientInput>(blank);
  const [err, setErr] = React.useState<Partial<Record<keyof ClientInput, string>>>({});
  const [busy, setBusy] = React.useState(false);
  React.useEffect(() => { if (open) { setV(client ? { companyName: client.companyName, segment: client.segment, contactName: client.contactName, contactEmail: client.contactEmail, contactPhone: client.contactPhone, internalNotes: client.internalNotes } : blank); setErr({}); } }, [open, client]);
  const set = (k: keyof ClientInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((p) => ({ ...p, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errors: typeof err = {};
    if (!v.companyName.trim()) errors.companyName = "Informe o nome da empresa.";
    if (v.contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.contactEmail.trim())) errors.contactEmail = "E-mail inválido.";
    setErr(errors);
    if (Object.keys(errors).length) return;
    setBusy(true);
    try {
      const data = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x.trim()])) as ClientInput;
      let saved: Client | undefined;
      if (client) await updateClient(client.id, data); else saved = await createClient(data);
      toast.success(client ? "Cliente atualizado." : "Cliente cadastrado.");
      onSaved?.(saved); onClose();
    } catch { toast.error("Não foi possível salvar. Tente novamente."); } finally { setBusy(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title={client ? "Editar cliente" : "Novo cliente"} description="Somente o nome da empresa é obrigatório.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div><Label htmlFor="c-name">Nome da empresa *</Label><Input id="c-name" autoFocus value={v.companyName} onChange={set("companyName")} invalid={!!err.companyName} /><FieldError>{err.companyName}</FieldError></div>
        <div><Label htmlFor="c-seg">Segmento</Label><Input id="c-seg" list="segments" value={v.segment} onChange={set("segment")} placeholder="Ex.: Bar e cervejaria" /><datalist id="segments">{segments.map((s) => <option key={s} value={s} />)}</datalist></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="c-contact">Responsável</Label><Input id="c-contact" value={v.contactName} onChange={set("contactName")} /></div>
          <div><Label htmlFor="c-phone">WhatsApp</Label><Input id="c-phone" type="tel" inputMode="tel" placeholder="(98) 99999-0000" value={v.contactPhone} onChange={set("contactPhone")} /></div>
        </div>
        <div><Label htmlFor="c-mail">E-mail de contato</Label><Input id="c-mail" type="email" value={v.contactEmail} onChange={set("contactEmail")} invalid={!!err.contactEmail} /><FieldError>{err.contactEmail}</FieldError></div>
        <div><Label htmlFor="c-notes">Observações internas</Label><AutoTextarea id="c-notes" minRows={3} value={v.internalNotes} onChange={set("internalNotes")} placeholder="Visível apenas para a equipe." /></div>
        <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" loading={busy}>{client ? "Salvar" : "Cadastrar cliente"}</Button></div>
      </form>
    </Modal>
  );
}

export function BriefingModal({ open, onClose, clients, defaultClientId, onCreated }: { open: boolean; onClose: () => void; clients: Client[]; defaultClientId?: string; onCreated?: (b: Briefing) => void }) {
  const [clientId, setClientId] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [err, setErr] = React.useState<{ client?: string; title?: string }>({});
  const [busy, setBusy] = React.useState(false);
  React.useEffect(() => { if (open) { setClientId(defaultClientId ?? ""); setTitle(""); setDescription(""); setErr({}); } }, [open, defaultClientId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errors: typeof err = {};
    if (!clientId) errors.client = "Selecione um cliente.";
    if (!title.trim()) errors.title = "Dê um título ao briefing.";
    setErr(errors);
    if (Object.keys(errors).length) return;
    setBusy(true);
    try {
      const b = await createBriefing({ clientId, title: title.trim(), description: description.trim() });
      toast.success("Briefing criado e link gerado.");
      onCreated?.(b); onClose();
    } catch { toast.error("Não foi possível criar o briefing."); } finally { setBusy(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title="Novo briefing" description="Um link individual e seguro será gerado automaticamente.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="b-client">Cliente *</Label>
          <NativeSelect id="b-client" value={clientId} onChange={(e) => setClientId(e.target.value)} aria-invalid={!!err.client}>
            <option value="">Selecione…</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
          </NativeSelect>
          <FieldError>{err.client}</FieldError>
        </div>
        <div><Label htmlFor="b-title">Título *</Label><Input id="b-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Roteiros — Campanha Black Friday" invalid={!!err.title} maxLength={120} /><FieldError>{err.title}</FieldError></div>
        <div><Label htmlFor="b-desc">Descrição interna</Label><AutoTextarea id="b-desc" minRows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Contexto para a equipe (o cliente não vê)." /></div>
        <p className="rounded-lg bg-neutral-50 px-3 py-2 text-xs text-muted">O formulário usa o modelo padrão de 15 perguntas.</p>
        <div className="flex justify-end gap-2 pt-1"><Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" loading={busy}>Criar briefing</Button></div>
      </form>
    </Modal>
  );
}
