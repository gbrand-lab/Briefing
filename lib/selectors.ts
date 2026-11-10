import type { Briefing, BriefingResponse, BriefingStatus, Client, DB } from "./types";

export function getStatus(b: Briefing, r?: BriefingResponse): BriefingStatus {
  if (b.archivedAt) return "archived";
  if (b.submittedAt) return "submitted";
  if (r && Object.keys(r.answers).length > 0 && !r.submittedAt) return "in_progress";
  return "pending";
}

export interface BriefingRow extends Briefing {
  client: Client | undefined;
  status: BriefingStatus;
  activeToken: string | null;
  response: BriefingResponse | undefined;
}

export function briefingRows(db: DB): BriefingRow[] {
  const clients = new Map(db.clients.map((c) => [c.id, c]));
  return db.briefings
    .map((b) => {
      const response = db.responses[b.id];
      const tk = db.tokens.find((t) => t.briefingId === b.id && !t.revokedAt);
      return { ...b, client: clients.get(b.clientId), status: getStatus(b, response), activeToken: tk?.token ?? null, response };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export interface ClientRow extends Client { briefingCount: number; lastResponseAt: string | null }

export function clientRows(db: DB): ClientRow[] {
  return db.clients
    .map((c) => {
      const bs = db.briefings.filter((b) => b.clientId === c.id);
      const last = bs.map((b) => b.submittedAt).filter((x): x is string => !!x).sort().pop() ?? null;
      return { ...c, briefingCount: bs.length, lastResponseAt: last };
    })
    .sort((a, b) => a.companyName.localeCompare(b.companyName, "pt-BR"));
}

export function overview(db: DB) {
  const rows = briefingRows(db).filter((r) => r.status !== "archived");
  const waiting = rows.filter((r) => r.status === "pending" || r.status === "in_progress");
  const answered = rows.filter((r) => r.status === "submitted");
  return {
    totalClients: db.clients.filter((c) => !c.archivedAt).length,
    sent: rows.length,
    waiting: waiting.length,
    answered: answered.length,
    recent: [...answered].sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? "")).slice(0, 6),
    waitingList: [...waiting].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(0, 8),
  };
}

export const STATUS_LABEL: Record<BriefingStatus, string> = {
  pending: "Pendente", in_progress: "Em andamento", submitted: "Respondido", archived: "Arquivado",
};

/** Resolve o token do link. Só tokens ativos (não revogados) de briefings não arquivados são aceitos. */
export function resolveToken(db: DB, token: string) {
  const tk = db.tokens.find((t) => t.token === token);
  if (!tk || tk.revokedAt) return null;
  const briefing = db.briefings.find((b) => b.id === tk.briefingId);
  if (!briefing || briefing.archivedAt) return null;
  const client = db.clients.find((c) => c.id === briefing.clientId);
  if (!client) return null;
  return { briefing, client, response: db.responses[briefing.id] };
}
