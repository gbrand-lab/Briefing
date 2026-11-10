"use client";
import { BRIEFING_TEMPLATE } from "./briefing-template";
import { writeDB } from "./store";
import type { Answers, DB } from "./types";
import { generateToken, newId } from "./utils";

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

/** Dados de demonstração, fictícios, para avaliar a interface. Substitui o conteúdo atual. */
export function loadDemoData() {
  const hops = newId(), aurora = newId(), lume = newId(), arq = newId();
  const mk = (id: string, companyName: string, segment: string, contactName: string, contactEmail: string, contactPhone: string, createdAt: string) =>
    ({ id, companyName, segment, contactName, contactEmail, contactPhone, internalNotes: "", archivedAt: null, createdAt, updatedAt: createdAt });
  const b1 = newId(), b2 = newId(), b3 = newId(), b4 = newId();
  const mkB = (id: string, clientId: string, title: string, description: string, createdAt: string, submittedAt: string | null) =>
    ({ id, clientId, title, description, templateVersion: BRIEFING_TEMPLATE.version, createdAt, updatedAt: submittedAt ?? createdAt, submittedAt, archivedAt: null });
  const answers: Answers = {
    q01: "Hops Beer — cervejaria artesanal e brewpub",
    q02: "Chopes artesanais de produção própria, cervejas em garrafa, petiscos autorais e eventos privados no salão.",
    q03: "Produzimos nossos rótulos na casa, com receitas exclusivas e ambiente que combina bar e cervejaria à vista.",
    q04: { value: "novos-clientes" },
    q05: "Adultos de 25 a 45 anos, curiosos por cerveja de qualidade, que valorizam experiência e boa companhia.",
    q06: "Muita gente acha que cerveja artesanal é cara ou amarga demais. Falta conhecimento sobre estilos.",
    q07: "Linha de chopes da casa e o novo rótulo IPA de verão.",
    q08: "Produção própria, ingredientes selecionados e harmonização com os petiscos.",
    q09: "Bastidores da produção, guia de estilos, harmonizações, histórias dos clientes.",
    q10: "Cliente que fez o primeiro aniversário de casamento no salão; evolução da receita da IPA.",
    q11: ["https://www.instagram.com/hopsbeerslz", "https://www.youtube.com/@exemplo"],
    q12: ["proxima", "descontraida"],
    q13: "O mestre cervejeiro e o gerente. Podemos gravar a fábrica, o salão e o balcão de chopes.",
    q14: "Lançamento da IPA de verão em dezembro e festa de fim de ano no dia 20.",
    q15: "Não citar concorrentes. Evitar associar o consumo de álcool a dirigir.",
  };
  const partial: Answers = { q01: "Clínica Aurora — saúde e bem-estar", q02: "Consultas de clínica geral, nutrição e fisioterapia." };
  const db: DB = {
    version: 1,
    clients: [
      mk(hops, "Hops Beer", "Bar e cervejaria", "Rafael Souza", "rafael@exemplo.com", "(98) 99999-0001", daysAgo(30)),
      mk(aurora, "Clínica Aurora", "Saúde", "Dra. Helena Prado", "helena@exemplo.com", "(98) 99999-0002", daysAgo(12)),
      mk(lume, "Studio Lume", "Beleza e estética", "Camila Torres", "camila@exemplo.com", "(98) 99999-0003", daysAgo(8)),
      mk(arq, "Arquitetura Norte", "Arquitetura", "", "", "", daysAgo(3)),
    ],
    briefings: [
      mkB(b1, hops, "Briefing Inicial — Novembro 2026", "Primeiro briefing de posicionamento.", daysAgo(20), daysAgo(17)),
      mkB(b2, aurora, "Roteiros — Campanha de Check-up", "", daysAgo(9), null),
      mkB(b3, lume, "Conteúdos Institucionais", "", daysAgo(7), null),
      mkB(b4, arq, "Nova Campanha Comercial", "", daysAgo(2), null),
    ],
    tokens: [b1, b2, b3, b4].map((id) => ({ token: generateToken(), briefingId: id, createdAt: daysAgo(1), revokedAt: null })),
    responses: {
      [b1]: { briefingId: b1, answers, step: 5, updatedAt: daysAgo(17), submittedAt: daysAgo(17) },
      [b2]: { briefingId: b2, answers: partial, step: 1, updatedAt: daysAgo(6), submittedAt: null },
    },
    notes: [{ id: newId(), briefingId: b1, author: "Equipe GBRAND", text: "Priorizar roteiros de bastidores da produção no primeiro ciclo.", createdAt: daysAgo(16) }],
  };
  writeDB(db);
}
