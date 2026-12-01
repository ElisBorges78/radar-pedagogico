// Semestres arquivados: guarda uma cópia do que foi enviado e deixa o Radar limpo para o próximo ciclo.
import { pb } from "./pb.js";

const OPC = { requestKey: null };

export const PARTES = [
  { id: "pla", rotulo: "Documentos do PLA coletivo", dica: "Arquivos enviados na aba PLA coletivo e o título dos slides." },
  { id: "conselho", rotulo: "Documentos do Conselho de classe", dica: "Arquivos de conselho enviados na aba Importar ou Conselho." },
  { id: "preench", rotulo: "Preenchimentos do Conselho, das áreas e da gestão", dica: "Intervenções, observações, acompanhamento por área e andamento. Cursos e tutores continuam." },
  { id: "alunos", rotulo: "Notas e frequência dos estudantes", dica: "Todos os alunos cadastrados. Só marque se o ano letivo acabou ou se vai importar tudo de novo." },
];

export function contar(alunos, c) {
  const areas = c?.areas || {};
  const conselho = c?.conselho || {};
  const preench = Object.keys(areas).length + Object.keys(c?.gestaoStatus || {}).length
    + Object.values(conselho).filter((x) => x && (x.obs || Array.isArray(x.intervencoes))).length;
  return {
    pla: (c?.planoColetivo?.docs || []).length,
    conselho: (c?.documentos || []).length,
    preench,
    alunos: alunos.length,
  };
}

const copia = (v) => JSON.parse(JSON.stringify(v ?? null));

// Monta o que será guardado para as partes escolhidas.
export function montarCopia(partes, alunos, c) {
  const dados = {};
  const resumo = { partes: [...partes] };
  if (partes.includes("pla")) {
    dados.pla = copia(c?.planoColetivo || { titulo: "", docs: [] });
    resumo.nomesPla = (dados.pla.docs || []).map((d) => d.nome);
  }
  if (partes.includes("conselho")) {
    dados.conselho = copia(c?.documentos || []);
    resumo.nomesConselho = dados.conselho.map((d) => d.nome);
  }
  if (partes.includes("preench")) {
    dados.preench = copia({ areas: c?.areas || {}, gestaoStatus: c?.gestaoStatus || {}, conselho: c?.conselho || {} });
    resumo.preench = contar([], c).preench;
  }
  if (partes.includes("alunos")) {
    dados.alunos = alunos.map((a) => ({ turma: a.turma, nome: a.nome, dados: a.dados || {} }));
    resumo.alunos = dados.alunos.length;
    resumo.turmas = [...new Set(dados.alunos.map((a) => a.turma))].sort();
  }
  return { resumo, dados };
}

// Critérios sem as partes escolhidas (o restante, como média e frequência mínima, fica).
export function criteriosLimpos(c, partes) {
  const novo = { ...c };
  if (partes.includes("pla")) delete novo.planoColetivo;
  if (partes.includes("conselho")) delete novo.documentos;
  if (partes.includes("preench")) {
    delete novo.areas;
    delete novo.gestaoStatus;
    if (novo.conselho) {
      const mantido = {};
      for (const [t, x] of Object.entries(novo.conselho)) {
        const f = {};
        if (x?.curso !== undefined) f.curso = x.curso;
        if (x?.tutores !== undefined) f.tutores = x.tutores;
        if (Object.keys(f).length) mantido[t] = f;
      }
      if (Object.keys(mantido).length) novo.conselho = mantido;
      else delete novo.conselho;
    }
  }
  return novo;
}

// Critérios com uma cópia guardada recolocada.
export function criteriosRestaurados(c, dados) {
  const novo = { ...c };
  if (dados.pla) novo.planoColetivo = dados.pla;
  if (dados.conselho) novo.documentos = dados.conselho;
  if (dados.preench) {
    novo.areas = dados.preench.areas;
    novo.gestaoStatus = dados.preench.gestaoStatus;
    novo.conselho = { ...(c.conselho || {}), ...(dados.preench.conselho || {}) };
  }
  return novo;
}

export const listarCiclos = (signal) => pb.collection("ciclos").getFullList({ sort: "-created", fields: "id,titulo,resumo,created", signal, requestKey: null });
export const lerCiclo = (id) => pb.collection("ciclos").getOne(id, OPC);
export const guardarCiclo = (titulo, resumo, dados) => pb.collection("ciclos").create({ titulo, resumo, dados }, OPC);
export const apagarCiclo = (id) => pb.collection("ciclos").delete(id, OPC);

export function sugestaoDeNome(data = new Date()) {
  return `${data.getMonth() < 6 ? "1º" : "2º"} semestre de ${data.getFullYear()}`;
}
