import type { Template } from "./types";

/** Modelo versionado do briefing (5 blocos, 15 perguntas). Respostas guardam apenas os ids das perguntas. */
export const BRIEFING_TEMPLATE: Template = {
  id: "gbrand-briefing-v1",
  name: "Briefing GBRAND — Conteúdo e roteirização",
  version: 1,
  blocks: [
    {
      id: "empresa", number: 1, title: "Sobre a empresa", description: "Quem é o seu negócio e o que o torna único.",
      questions: [
        { id: "q01", number: 1, type: "short_text", required: true, label: "Qual o nome da empresa e seu segmento de atuação?", placeholder: "Ex.: Hops Beer — cervejaria artesanal", maxLength: 200 },
        { id: "q02", number: 2, type: "long_text", required: true, label: "Quais são os principais produtos ou serviços que a empresa oferece?", placeholder: "Liste e descreva o que vocês vendem ou entregam." },
        { id: "q03", number: 3, type: "long_text", required: false, label: "Quais são os maiores diferenciais da empresa em relação aos concorrentes?", placeholder: "O que faz o cliente escolher vocês?" },
      ],
    },
    {
      id: "objetivos", number: 2, title: "Objetivos e público", description: "Para onde queremos levar a marca e quem queremos alcançar.",
      questions: [
        {
          id: "q04", number: 4, type: "single_choice", required: true, allowOther: true,
          label: "Qual o principal objetivo dos conteúdos que vamos produzir?",
          options: [
            { value: "novos-clientes", label: "Atrair novos clientes" },
            { value: "vendas", label: "Gerar vendas ou agendamentos" },
            { value: "autoridade", label: "Fortalecer a autoridade da marca" },
            { value: "apresentar", label: "Apresentar produtos ou serviços" },
            { value: "campanhas", label: "Divulgar campanhas ou novidades" },
            { value: "outro", label: "Outro" },
          ],
        },
        { id: "q05", number: 5, type: "long_text", required: true, label: "Quem é o público que queremos alcançar?", helper: "Descreva o perfil dos clientes, faixa etária, interesses e necessidades." },
        { id: "q06", number: 6, type: "long_text", required: false, label: "Quais são as principais dúvidas, dificuldades ou objeções que seus clientes apresentam?" },
      ],
    },
    {
      id: "conteudos", number: 3, title: "Conteúdos e roteiros", description: "O que precisa aparecer nos vídeos, cards e publicações.",
      questions: [
        { id: "q07", number: 7, type: "long_text", required: true, label: "Quais produtos, serviços ou assuntos você gostaria de destacar nesta produção?" },
        { id: "q08", number: 8, type: "long_text", required: true, label: "Quais informações, benefícios ou argumentos são indispensáveis ao falar desses produtos ou serviços?" },
        { id: "q09", number: 9, type: "long_text", required: false, label: "Quais temas ou assuntos você acredita que seriam interessantes abordar nas redes sociais da empresa?" },
        { id: "q10", number: 10, type: "long_text", required: false, label: "Existe alguma história, resultado, experiência com clientes ou situação dos bastidores que poderíamos transformar em conteúdo?" },
        { id: "q11", number: 11, type: "links", required: false, label: "Existem referências de vídeos, publicações ou perfis que você gosta e gostaria de utilizar como inspiração?", helper: "Cole links do Instagram, TikTok, YouTube ou de qualquer site.", placeholder: "https://instagram.com/…" },
      ],
    },
    {
      id: "comunicacao", number: 4, title: "Comunicação e produção", description: "O tom da marca e a logística das gravações.",
      questions: [
        {
          id: "q12", number: 12, type: "multi_choice", required: false,
          label: "Como você gostaria que a marca se comunicasse?", helper: "Você pode marcar mais de uma opção.",
          options: [
            { value: "profissional", label: "Profissional e institucional" },
            { value: "educativa", label: "Educativa e explicativa" },
            { value: "proxima", label: "Próxima e espontânea" },
            { value: "descontraida", label: "Descontraída e bem-humorada" },
            { value: "sofisticada", label: "Sofisticada e premium" },
            { value: "comercial", label: "Comercial e objetiva" },
          ],
        },
        { id: "q13", number: 13, type: "long_text", required: false, label: "Quem estará disponível para participar das gravações e quais ambientes ou atividades poderemos registrar?" },
      ],
    },
    {
      id: "campanhas", number: 5, title: "Campanhas e direcionamentos", description: "Datas, lançamentos e cuidados que precisamos respeitar.",
      questions: [
        { id: "q14", number: 14, type: "long_text", required: true, label: "Existe alguma campanha, promoção, lançamento, evento ou data importante que precisamos considerar?", helper: "Se não houver nada agora, use o atalho abaixo.", quickAnswers: ["Nenhuma no momento"] },
        { id: "q15", number: 15, type: "long_text", required: false, label: "Existe alguma informação, orientação ou restrição que você considera importante para a criação dos conteúdos?" },
      ],
    },
  ],
};

export const ALL_QUESTIONS = BRIEFING_TEMPLATE.blocks.flatMap((b) => b.questions.map((q) => ({ ...q, blockId: b.id })));
export const QUESTION_COUNT = ALL_QUESTIONS.length;
