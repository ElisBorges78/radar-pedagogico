// Instrumental de Acompanhamento por Área (Conselho de Classe): estrutura, exemplos e cálculos automáticos.
import { COMPONENTES, TURMAS, semAcento, analisarFreq, analisarNotas, resumoAluno, ehUrgente } from "./domain.js";

export const AREAS = [
  { id: "humanas", nome: "Ciências Humanas", componentes: "História, Geografia, Filosofia, Sociologia" },
  { id: "linguagens", nome: "Linguagens", componentes: "Língua Portuguesa, Língua Inglesa, Artes, Educação Física" },
  { id: "matematica", nome: "Matemática", componentes: "Matemática" },
  { id: "natureza", nome: "Ciências da Natureza", componentes: "Biologia, Física, Química" },
  { id: "tecnologia", nome: "Robótica e Inteligência Artificial", componentes: "Robótica Educacional, Inteligência Artificial" },
];

export const SERIES = [1, 2, 3];

export const CAUSAS = [
  { id: "aprendizagem", titulo: "Dificuldades de Aprendizagem", ajuda: "Dificuldades ligadas ao processo cognitivo ou ao domínio dos conteúdos.", exemplos: ["Dificuldade de interpretação textual", "Baixa compreensão conceitual", "Dificuldade em leitura de mapas e gráficos", "Pouca argumentação escrita", "Dificuldade de associação histórica-temporal"] },
  { id: "frequencia", titulo: "Baixa Frequência", ajuda: "Quando a infrequência interfere no desempenho.", exemplos: ["Estudantes faltosos", "Ausência recorrente em dias avaliativos", "Frequência irregular", "Grupo significativo com frequência abaixo de 75%"] },
  { id: "entrega", titulo: "Falta de Entrega de Atividades", ajuda: "Problemas ligados ao cumprimento das demandas pedagógicas.", exemplos: ["Não entrega de atividades AV1", "Ausência de produção nas eletivas", "Tarefas incompletas"] },
  { id: "socioemocional", titulo: "Questões Socioemocionais", ajuda: "Fatores emocionais ou comportamentais percebidos.", exemplos: ["Desmotivação", "Ansiedade", "Baixa autoestima", "Dificuldade de interação", "Conflitos interpessoais"] },
  { id: "outros", titulo: "Outros Fatores", ajuda: "Tudo o que não se enquadra nas colunas anteriores.", exemplos: ["Uso excessivo de celular", "Dificuldade de organização pessoal", "Pouca participação oral", "Ausência de material didático", "Resistência à metodologia"] },
];

export const SITUACOES = ["Baixo rendimento contínuo", "Frequência abaixo de 75%", "Não entrega atividades", "Dificuldade severa de leitura/interpretação", "Desmotivação acentuada", "Retraimento em sala", "Dificuldade de participação"];
export const ENCAMINHAMENTOS = ["Acompanhamento pela tutoria", "Convocação da família", "Reforço orientado", "Encaminhamento ao socioemocional", "Plano de recuperação", "Monitoramento quinzenal"];

export const vazioPeriodo = () => ({
  abaixo: {},
  causas: {},
  prioritarios: [],
  intervencoes: [],
  avaliacao: [],
  gestao: [],
  obs: "",
});

export function areaInfo(base, id) {
  const padrao = AREAS.find((a) => a.id === id) || AREAS[0];
  const salvo = base?.areas?.[id]?.info || {};
  return { componentes: salvo.componentes ?? padrao.componentes, coordenador: salvo.coordenador ?? "", professores: salvo.professores ?? "" };
}

export function dadosPeriodo(base, id, p) {
  return { ...vazioPeriodo(), ...(base?.areas?.[id]?.periodos?.[p] || {}) };
}

export const listaComponentesTexto = (t) => (t || "").split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);

// Componente do sistema que corresponde a um nome digitado (ex.: "Matemática").
export function achaComponente(nome) {
  const n = semAcento(nome).toLowerCase().trim();
  if (!n) return null;
  return Object.keys(COMPONENTES).find((k) => {
    const c = semAcento(COMPONENTES[k].nome).toLowerCase();
    const curto = semAcento(COMPONENTES[k].curto || "").toLowerCase();
    return c === n || curto === n || c.includes(n) || n.includes(c);
  }) || null;
}

const ok = (v) => typeof v === "number" && Number.isFinite(v);

// Estudantes abaixo da média no período, por série e componente, com os dados já importados.
export function contarAbaixo(alunos, nomeComp, serie, p, c) {
  const k = achaComponente(nomeComp);
  if (!k) return null;
  const turmas = TURMAS.filter((t) => t.serie === serie && t.componentes.includes(k)).map((t) => t.codigo);
  if (!turmas.length) return null;
  const notas = alunos.filter((a) => turmas.includes(a.turma)).map((a) => a.dados?.[k]?.notas?.[p]).filter(ok);
  if (!notas.length) return null;
  return notas.filter((v) => v < c.media).length;
}

// Sugestões de estudantes prioritários (risco de reprovação ou frequência crítica) nos componentes da área.
export function sugerirPrioritarios(alunos, nomesComp, c) {
  const chaves = [...new Set(nomesComp.map(achaComponente).filter(Boolean))];
  if (!chaves.length) return [];
  const saida = [];
  for (const a of alunos) {
    const r = resumoAluno(a, c);
    if (!ehUrgente(r)) continue;
    for (const k of chaves) {
      if (!r.porComp[k]) continue;
      const n = analisarNotas(a, k, c);
      const f = analisarFreq(a, k, c);
      const nota = ["reprovado"].includes(n.status);
      const falta = ["reprovado", "critica"].includes(f.status);
      if (!nota && !falta) continue;
      saida.push({
        nome: a.nome,
        turma: a.turma,
        componente: COMPONENTES[k].nome,
        situacao: nota && falta ? "Baixo rendimento e frequência abaixo de 75%" : nota ? "Risco de reprovação por nota" : "Frequência abaixo de 75%",
        encaminhamento: falta ? "Convocação da família" : "Plano de recuperação",
      });
    }
  }
  return saida.sort((x, y) => x.turma.localeCompare(y.turma) || x.nome.localeCompare(y.nome, "pt-BR"));
}

// Valor da tabela "abaixo da média" (digitado ou contado automaticamente), para um componente e série.
export function valorAbaixo(d, serie, comp, alunos, p, c) {
  const m = d?.abaixo?.[serie]?.[comp];
  if (m !== undefined) return m === "" || m === null ? null : Number(m);
  return contarAbaixo(alunos, comp, serie, p, c);
}

const cheio = (v) => (typeof v === "string" ? v.trim() !== "" : !!v);

// A área já tem algo salvo neste período?
export function areaPreenchida(d) {
  if (!d) return false;
  const soValores = (o) => Object.values(o || {}).some((x) => (typeof x === "object" && x ? soValores(x) : cheio(x)));
  const linhas = (l) => (l || []).some((x) => Object.values(x || {}).some(cheio));
  return soValores(d.abaixo) || soValores(d.causas) || linhas(d.prioritarios) || linhas(d.intervencoes) || linhas(d.avaliacao) || linhas(d.gestao) || cheio(d.obs);
}
