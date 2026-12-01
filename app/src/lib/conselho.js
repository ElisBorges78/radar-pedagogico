// Relatório do Conselho de Classe: números por turma e por série a partir das notas e frequências do período.
import { COMPONENTES, TURMAS, componentesDaTurma, inicioDe } from "./domain.js";

export const INTERVENCOES = [
  "Reunião com pais/responsáveis",
  "Escuta atenta e qualificada pelos gestores aos estudantes",
  "Orientação e recomendação de melhorias pela liderança de turma",
  "Orientação e recomendações pela tutoria",
  "Implementação de mentorias junto ao Estudo Orientado pelos professores",
  "Fortalecimento das monitorias pelos professores",
  "Implementação de outras metodologias pelos docentes, a partir das sinalizações feitas no Conselho de Classe",
  "Aulões",
  "Acionar o Conselho Tutelar",
];

// Cursos e tutores do instrumental do Conselho de Classe (podem ser editados em cada turma).
export const CONSELHO_PADRAO = {
  100: { curso: "Administração", tutores: "Thays, Eloyana e Adriano" },
  101: { curso: "Agricultura", tutores: "Geordilene e Hugo" },
  102: { curso: "Farmácia", tutores: "Klaylton e Nara" },
  103: { curso: "Gerência em Saúde", tutores: "Alexsandro e Hernanda" },
  200: { curso: "Agricultura", tutores: "R-Black, Fábio e Nilton" },
  203: { curso: "Farmácia", tutores: "Auricélia, Silvany e Késsia" },
  204: { curso: "Alimentos", tutores: "Jocília e Elisvaniltom" },
  205: { curso: "Farmácia", tutores: "Madla, Neide e Charles" },
};

export function configDaTurma(c, turma) {
  const salvo = c?.conselho?.[turma] || {};
  const base = CONSELHO_PADRAO[turma] || {};
  return {
    curso: salvo.curso ?? base.curso ?? "",
    tutores: salvo.tutores ?? base.tutores ?? "",
    intervencoes: Array.isArray(salvo.intervencoes) ? salvo.intervencoes : INTERVENCOES,
    obs: salvo.obs ?? "",
  };
}

const ok = (v) => typeof v === "number" && Number.isFinite(v);
const media = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const semAcento = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Último período que já tem alguma nota ou frequência.
export function periodoPadrao(alunos, c) {
  for (let p = c.periodos; p >= 1; p--) {
    for (const a of alunos) for (const d of Object.values(a.dados || {})) if (ok(d?.notas?.[p]) || ok(d?.freq?.[p])) return p;
  }
  return 1;
}

export function calcularTurma(alunos, turma, p, c) {
  const lista = alunos.filter((a) => a.turma === turma);
  const comps = componentesDaTurma(turma).filter((k) => inicioDe(turma, k, c) <= p);
  const porComp = comps.map((k) => ({ k, nome: COMPONENTES[k].nome, notas: [], freqs: [] }));
  const linhas = [];
  for (const a of lista) {
    const ns = [];
    const fs = [];
    for (const pc of porComp) {
      const d = a.dados?.[pc.k] || {};
      const n = d.notas?.[p];
      const f = d.freq?.[p];
      if (ok(n)) { ns.push(n); pc.notas.push(n); }
      if (ok(f)) { fs.push(f); pc.freqs.push(f); }
    }
    if (ns.length || fs.length) linhas.push({ aluno: a, media: ns.length ? media(ns) : null, freq: fs.length ? media(fs) : null });
  }
  const comNota = linhas.filter((l) => l.media !== null);
  const comFreq = linhas.filter((l) => l.freq !== null);
  const abaixoMedia = comNota.filter((l) => l.media < c.media).sort((a, b) => a.media - b.media);
  const abaixoFreq = comFreq.filter((l) => l.freq < c.freqMin).sort((a, b) => a.freq - b.freq);
  const compsStat = porComp.map((pc) => ({
    k: pc.k,
    nome: pc.nome,
    mediaTurma: pc.notas.length ? media(pc.notas) : null,
    freqTurma: pc.freqs.length ? media(pc.freqs) : null,
    abaixo: pc.notas.filter((v) => v < c.media).length,
    n: pc.notas.length,
  }));
  const acha = (re) => compsStat.filter((s) => re.test(semAcento(s.nome)) && s.n > 0);
  const contar = (re) => {
    const g = acha(re);
    return g.length ? Math.max(...g.map((s) => s.abaixo)) : null;
  };
  const celulas = porComp.reduce((s, pc) => s + pc.notas.length, 0);
  const celulasOk = porComp.reduce((s, pc) => s + pc.notas.filter((v) => v >= c.media).length, 0);
  const melhores = [...comNota].sort((a, b) => b.media - a.media);
  return {
    turma,
    serie: TURMAS.find((t) => t.codigo === turma)?.serie,
    temDados: linhas.length > 0,
    nAlunos: lista.length,
    nNota: comNota.length,
    nFreq: comFreq.length,
    nAcima: comNota.length - abaixoMedia.length,
    somaFreq: comFreq.reduce((s, l) => s + l.freq, 0),
    abaixoMedia,
    abaixoFreq,
    compsStat,
    compsFreqBaixa: compsStat.filter((s) => s.freqTurma !== null && s.freqTurma < c.freqMin),
    compsRendBaixo: compsStat.filter((s) => s.mediaTurma !== null && s.mediaTurma < c.media),
    lp: contar(/portugu/),
    mat: contar(/matem/),
    freqMedia: comFreq.length ? media(comFreq.map((l) => l.freq)) : null,
    rendimento: comNota.length ? ((comNota.length - abaixoMedia.length) / comNota.length) * 100 : null,
    aprovados: celulas ? (celulasOk / celulas) * 100 : null,
    melhor: melhores[0] || null,
  };
}

const somaN = (xs) => xs.reduce((s, x) => s + (x ?? 0), 0);

export function resumoSerie(calcs) {
  const com = calcs.filter((t) => t.temDados);
  const nNota = somaN(com.map((t) => t.nNota));
  const nFreq = somaN(com.map((t) => t.nFreq));
  const comLP = com.filter((t) => t.lp !== null);
  const comMat = com.filter((t) => t.mat !== null);
  const aprovadosTurmas = com.filter((t) => t.aprovados !== null);
  const melhorAluno = com.filter((t) => t.melhor).sort((a, b) => b.melhor.media - a.melhor.media)[0] || null;
  const maiorAprov = [...aprovadosTurmas].sort((a, b) => b.aprovados - a.aprovados)[0] || null;
  const maiorFreq = com.filter((t) => t.freqMedia !== null).sort((a, b) => b.freqMedia - a.freqMedia)[0] || null;
  return {
    rendimento: nNota ? (somaN(com.map((t) => t.nAcima)) / nNota) * 100 : null,
    freq: nFreq ? somaN(com.map((t) => t.somaFreq)) / nFreq : null,
    lp: comLP.length ? somaN(comLP.map((t) => t.lp)) : null,
    mat: comMat.length ? somaN(comMat.map((t) => t.mat)) : null,
    aprovados: aprovadosTurmas.length ? somaN(aprovadosTurmas.map((t) => t.aprovados)) / aprovadosTurmas.length : null,
    melhorAluno,
    maiorAprov,
    maiorFreq,
    nTurmas: com.length,
  };
}
