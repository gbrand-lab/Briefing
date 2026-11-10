export type QuestionType = "short_text" | "long_text" | "single_choice" | "multi_choice" | "links";

export interface Option { value: string; label: string }

export interface Question {
  id: string;
  number: number;
  label: string;
  helper?: string;
  type: QuestionType;
  required: boolean;
  placeholder?: string;
  options?: Option[];
  allowOther?: boolean;
  quickAnswers?: string[];
  maxLength?: number;
}

export interface Block { id: string; number: number; title: string; description: string; questions: Question[] }
export interface Template { id: string; name: string; version: number; blocks: Block[] }

export interface SingleAnswer { value: string; other?: string }
export type AnswerValue = string | string[] | SingleAnswer;
export type Answers = Record<string, AnswerValue>;

export interface Client {
  id: string;
  companyName: string;
  segment: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  internalNotes: string;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Briefing {
  id: string;
  clientId: string;
  title: string;
  description: string;
  templateVersion: number;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
  archivedAt: string | null;
}

export interface AccessToken { token: string; briefingId: string; createdAt: string; revokedAt: string | null }

export interface BriefingResponse {
  briefingId: string;
  answers: Answers;
  step: number;
  updatedAt: string;
  submittedAt: string | null;
}

export interface Note { id: string; briefingId: string; author: string; text: string; createdAt: string }

export type BriefingStatus = "pending" | "in_progress" | "submitted" | "archived";

export interface DB {
  version: 1;
  clients: Client[];
  briefings: Briefing[];
  tokens: AccessToken[];
  responses: Record<string, BriefingResponse>;
  notes: Note[];
}
