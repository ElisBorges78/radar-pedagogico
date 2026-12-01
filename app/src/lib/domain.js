// Regras do Radar Pedagógico: turmas oficiais, critérios e projeções.

export const TURMAS = [
  { codigo: "100", serie: 1, componentes: ["robotica", "ia"] },
  { codigo: "101", serie: 1, componentes: ["robotica", "ia"] },
  { codigo: "102", serie: 1, componentes: ["robotica", "ia"] },
  { codigo: "103", serie: 1, componentes: ["robotica", "ia"] },
  { codigo: "200", serie: 2, componentes: ["ia"] },
  { codigo: "203", serie: 2, componentes: ["ia"] },
  { codigo: "204", serie: 2, componentes: ["ia"] },
  { codigo: "205", serie: 2, componentes: ["ia"] },
];

export const CODIGOS = TURMAS.map((t) => t.codigo);

export const COMPONENTES = {
  robotica: { nome: "Robótica Educacional", curto: "Robótica", cor: "#0b6e6e" },
  ia: { nome: "Inteligência Artificial", curto: "IA", cor: "#c2570c" },
};

const COMPONENTES_BASE = { ...COMPONENTES };
const COMPONENTES_TURMA_BASE = Object.fromEntries(TURMAS.map((t) => [t.codigo, [...t.componentes]]));

// Cores escuras o bastante para texto e gráficos sobre fundo claro.
export const PALETA_EXTRA = ["#5b3fa0", "#1f5fa8", "#a3265b", "#4d6f12", "#8a5a00", "#8a3d9e", "#006b8f", "#b0412a"];

// Componentes extras (cadastrados pelo usuário ao enviar PDFs de outros componentes).
// Entram nas mesmas listas dos componentes originais e recebem as mesmas análises.
export function registrarExtras(extras = []) {
  for (const k of Object.keys(COMPONENTES)) if (!(k in COMPONENTES_BASE)) delete COMPONENTES[k];
  for (const t of TURMAS) t.componentes = [...COMPONENTES_TURMA_BASE[t.codigo]];
  for (const e of extras || []) {
    if (!e?.key) continue;
    COMPONENTES[e.key] = { nome: e.nome, curto: e.curto || e.nome, cor: e.cor || PALETA_EXTRA[0], extra: true };
    for (const cod of e.turmas || []) {
      const t = TURMAS.find((x) => x.codigo === cod);
      if (t && !t.componentes.includes(e.key)) t.componentes.push(e.key);
    }
  }
}

export const listaComponentes = () => Object.keys(COMPONENTES);

export const DEFAULT_CRITERIOS = {
  extras: [],
  media: 6,
  minRecuperacao: 3,
  freqMin: 75,
  margemAlerta: 5,
  periodos: 4,
  nomePeriodo: "Bimestre",
  aulasPeriodo: { robotica: 20, ia: 20 },
};

export function mesclarCriterios(v) {
  const d = DEFAULT_CRITERIOS;
  const x = v || {};
  return {
    ...d,
    ...x,
    aulasPeriodo: { ...d.aulasPeriodo, ...(x.aulasPeriodo || {}) },
  };
}

// Primeiro período em que o componente existe para a turma (ex.: começou no 2º semestre = 3º bimestre).
// Inteligência Artificial começou no 2º semestre (3º bimestre) em todas as turmas; Robótica tem os 4 bimestres.
export const INICIO_PADRAO = { ia: 3 };

export const inicioDe = (turma, comp, c) => Number(c?.inicioTurma?.[turma]?.[comp]) || 1;

const temValor = (v) => typeof v === "number" && Number.isFinite(v);

// Resolve o início de cada componente por turma: valor escolhido em Critérios ou, no modo automático,
// o primeiro período com dados quando os dados só começam no 3º período ou depois.
export function resolverInicios(alunos, c) {
  const inicioTurma = {};
  for (const t of TURMAS) {
    inicioTurma[t.codigo] = {};
    const lista = alunos.filter((a) => a.turma === t.codigo);
    for (const comp of t.componentes) {
      const escolhido = Number(c.inicio?.[t.serie]?.[comp]);
      if (escolhido >= 1 && escolhido <= c.periodos) {
        inicioTurma[t.codigo][comp] = escolhido;
        continue;
      }
      let menor = Infinity;
      for (const a of lista) {
        const d = a.dados?.[comp] || {};
        for (let p = 1; p <= c.periodos; p++) {
          if (temValor(d.notas?.[p]) || temValor(d.freq?.[p]) || temValor(d.faltas?.[p])) {
            if (p < menor) menor = p;
            break;
          }
        }
      }
      if (INICIO_PADRAO[comp] && INICIO_PADRAO[comp] <= c.periodos) {
        inicioTurma[t.codigo][comp] = INICIO_PADRAO[comp];
        continue;
      }
      inicioTurma[t.codigo][comp] = menor >= 3 && menor <= c.periodos ? menor : 1;
    }
  }
  return { ...c, inicioTurma };
}

export const turmaInfo = (codigo) => TURMAS.find((t) => t.codigo === codigo);
export const componentesDaTurma = (codigo) => turmaInfo(codigo)?.componentes || ["robotica", "ia"];
export const serieDaTurma = (codigo) => turmaInfo(codigo)?.serie ?? (String(codigo).startsWith("2") ? 2 : 1);

// Resultado final do ano: guardado como um "período" à parte (99), fora dos bimestres.
export const PERIODO_FINAL = 99;

export function rotuloPeriodo(i, c, curto = false) {
  if (i === PERIODO_FINAL) return curto ? "Final" : "Resultado final";
  const nome = c.nomePeriodo || "Bimestre";
  if (curto) return `${i}º ${nome.slice(0, 3)}.`;
  return `${i}º ${nome}`;
}

/* ---------- nomes ---------- */

export function semAcento(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function chaveNome(s) {
  return semAcento(s)
    .toUpperCase()
    .replace(/[^A-Z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function chaveOrdenada(s) {
  return chaveNome(s).split(" ").filter(Boolean).sort().join(" ");
}

export function normalizarTurma(raw) {
  const s = String(raw ?? "");
  for (const cod of CODIGOS) {
    if (new RegExp(`(^|[^0-9])${cod}([^0-9]|$)`).test(s)) return cod;
  }
  return null;
}

export function formatarNome(nome) {
  const peq = new Set(["DE", "DA", "DO", "DAS", "DOS", "E"]);
  return String(nome || "")
    .toLowerCase()
    .split(" ")
    .map((p, i) => (i > 0 && peq.has(p.toUpperCase()) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(" ");
}

/* ---------- dados ---------- */

const isNum = (v) => typeof v === "number" && Number.isFinite(v);

export function dadosVazios() {
  return {};
}

export function mesclarDados(a, b) {
  const out = JSON.parse(JSON.stringify(a || {}));
  for (const comp of Object.keys(b || {})) {
    out[comp] = out[comp] || {};
    for (const tipo of Object.keys(b[comp] || {})) {
      out[comp][tipo] = { ...(out[comp][tipo] || {}), ...b[comp][tipo] };
    }
  }
  return out;
}

export function definirValor(dados, comp, tipo, periodo, valor) {
  const d = dados || {};
  d[comp] = d[comp] || {};
  d[comp][tipo] = d[comp][tipo] || {};
  if (valor === null || valor === undefined || valor === "") delete d[comp][tipo][periodo];
  else d[comp][tipo][periodo] = valor;
  return d;
}

/* ---------- análise de notas ---------- */

export function analisarNotas(aluno, comp, c) {
  const d = aluno.dados?.[comp]?.notas || {};
  const ini = inicioDe(aluno.turma, comp, c);
  const P = Math.max(1, c.periodos - ini + 1);
  const arr = Array.from({ length: c.periodos }, (_, i) => (i + 1 >= ini && isNum(d[i + 1]) ? d[i + 1] : null));
  const feitas = arr.filter((v) => v !== null);
  const n = feitas.length;
  const finalNota = isNum(d[PERIODO_FINAL]) ? Math.max(0, Math.min(10, d[PERIODO_FINAL])) : null;
  if (finalNota !== null) {
    const f = finalNota.toFixed(1).replace(".", ",");
    const aprov = finalNota >= c.media;
    const reprov = !aprov && finalNota < c.minRecuperacao;
    const status = aprov ? "aprovado" : reprov ? "reprovado" : "recuperacao";
    const texto = aprov ? `Resultado final: aprovado por nota (média ${f})` : reprov ? `Resultado final: reprovado por nota (média ${f})` : `Resultado final: recuperação (média ${f})`;
    return { status, arr, n: Math.max(n, 1), P, ini, restantes: 0, media: finalNota, soma: finalNota * P, minFinal: finalNota, maxFinal: finalNota, necessario: null, recuperacao: aprov || reprov ? "nao" : "sim", texto, final: true };
  }
  if (!n) return { status: "sem-dados", arr, n: 0, P, ini, restantes: P, media: null, recuperacao: "indefinido", texto: "Sem notas lançadas" };

  const soma = feitas.reduce((a, b) => a + b, 0);
  const media = soma / n;
  const restantes = P - n;
  const minFinal = soma / P;
  const maxFinal = (soma + 10 * restantes) / P;
  const fmt = (v) => v.toFixed(1).replace(".", ",");
  let status;
  let texto;
  let recuperacao;
  let necessario = null;

  if (restantes === 0) {
    if (media >= c.media) {
      status = "aprovado";
      recuperacao = "nao";
      texto = `Aprovado com média ${fmt(media)}`;
    } else if (media < c.minRecuperacao) {
      status = "reprovado";
      recuperacao = "nao";
      texto = `Reprovado: média ${fmt(media)} abaixo de ${fmt(c.minRecuperacao)}`;
    } else {
      status = "recuperacao";
      recuperacao = "sim";
      texto = `Precisa de recuperação (média ${fmt(media)})`;
    }
  } else if (minFinal >= c.media) {
    status = "aprovado";
    recuperacao = "nao";
    texto = "Já aprovado, mesmo sem as próximas avaliações";
  } else if (c.minRecuperacao > 0 && maxFinal < c.minRecuperacao) {
    status = "reprovado";
    recuperacao = "nao";
    texto = "Já reprovado: nem com nota 10 nas próximas avaliações chega à recuperação";
  } else if (maxFinal < c.media) {
    status = "recuperacao";
    recuperacao = "sim";
    texto = "Já vai para recuperação: nem com nota 10 alcança a média";
  } else {
    necessario = (c.media * P - soma) / restantes;
    status = media < c.media ? "risco" : "andamento";
    recuperacao = status === "risco" ? "possivel" : "nao";
    texto =
      status === "risco"
        ? `Em risco: precisa de média ${fmt(Math.max(necessario, 0))} nos ${restantes} período(s) restantes`
        : `No caminho: média ${fmt(media)}, faltam ${restantes} período(s)`;
  }
  return { status, arr, n, P, ini, restantes, media, soma, minFinal, maxFinal, necessario, recuperacao, texto };
}

/* ---------- análise de frequência ---------- */

export function analisarFreq(aluno, comp, c) {
  const f = aluno.dados?.[comp]?.freq || {};
  const fa = aluno.dados?.[comp]?.faltas || {};
  const ini = inicioDe(aluno.turma, comp, c);
  const P = Math.max(1, c.periodos - ini + 1);
  const aulasP = Number(c.aulasPeriodo?.[comp]) || 20;
  const arr = Array.from({ length: c.periodos }, (_, i) => {
    const k = i + 1;
    if (k < ini) return null;
    if (isNum(f[k])) return Math.max(0, Math.min(100, f[k]));
    if (isNum(fa[k])) return Math.max(0, Math.min(100, 100 - (fa[k] / aulasP) * 100));
    return null;
  });
  const faltasArr = Array.from({ length: c.periodos }, (_, i) => (i + 1 >= ini && isNum(fa[i + 1]) ? fa[i + 1] : null));
  const feitas = arr.filter((v) => v !== null);
  const n = feitas.length;
  let finalFreq = null;
  if (isNum(f[PERIODO_FINAL])) finalFreq = Math.max(0, Math.min(100, f[PERIODO_FINAL]));
  else if (isNum(fa[PERIODO_FINAL])) finalFreq = Math.max(0, Math.min(100, 100 - (fa[PERIODO_FINAL] / (aulasP * P)) * 100));
  const faltasTotal = faltasArr.some((v) => v !== null) ? faltasArr.reduce((a, b) => a + (b || 0), 0) : null;
  const faltasPermitidas = Math.floor(aulasP * P * (1 - c.freqMin / 100));
  if (finalFreq !== null) {
    const fm = finalFreq.toFixed(1).replace(".", ",");
    const reprovado = finalFreq < c.freqMin;
    return {
      status: reprovado ? "reprovado" : "regular", arr, faltasArr, n: Math.max(n, 1), P, ini, restantes: 0, media: finalFreq, faltasPct: 100 - finalFreq, maxFinal: finalFreq,
      faltasTotal: isNum(fa[PERIODO_FINAL]) ? fa[PERIODO_FINAL] : faltasTotal, faltasPermitidas,
      texto: reprovado ? `Resultado final: reprovado por falta (frequência ${fm}%, mínimo ${c.freqMin}%)` : `Resultado final: frequência de ${fm}% (dentro do mínimo de ${c.freqMin}%)`, final: true,
    };
  }
  if (!n) return { status: "sem-dados", arr, faltasArr, n: 0, P, ini, media: null, faltasTotal, faltasPermitidas, texto: "Sem frequência lançada" };

  const soma = feitas.reduce((a, b) => a + b, 0);
  const media = soma / n;
  const restantes = P - n;
  const maxFinal = (soma + 100 * restantes) / P;
  const fmt = (v) => v.toFixed(1).replace(".", ",");
  let status;
  let texto;
  if (restantes === 0 && media < c.freqMin) {
    status = "reprovado";
    texto = `Reprovado por falta: frequência de ${fmt(media)}% (mínimo ${c.freqMin}%)`;
  } else if (restantes > 0 && maxFinal < c.freqMin) {
    status = "reprovado";
    texto = `Reprovado por falta: mesmo com presença total não chega a ${c.freqMin}%`;
  } else if (media < c.freqMin) {
    status = "critica";
    texto = `Frequência crítica: ${fmt(media)}% — abaixo do mínimo de ${c.freqMin}%`;
  } else if (media < c.freqMin + c.margemAlerta) {
    status = "atencao";
    texto = `Atenção: ${fmt(media)}% — perto do mínimo de ${c.freqMin}%`;
  } else {
    status = "regular";
    texto = `Regular: ${fmt(media)}% de frequência`;
  }
  const faltasPct = 100 - media;
  return { status, arr, faltasArr, n, P, ini, restantes, media, faltasPct, maxFinal, faltasTotal, faltasPermitidas, texto };
}

const ORDEM_FREQ = { reprovado: 4, critica: 3, atencao: 2, regular: 1, "sem-dados": 0 };
const ORDEM_NOTA = { reprovado: 5, recuperacao: 4, risco: 3, andamento: 2, aprovado: 1, "sem-dados": 0 };

export function resumoAluno(aluno, c) {
  const comps = componentesDaTurma(aluno.turma);
  const porComp = {};
  let pior = "sem-dados";
  let piorNota = "sem-dados";
  let somaMedias = 0;
  let nMedias = 0;
  let somaFreq = 0;
  let nFreq = 0;
  for (const comp of comps) {
    const notas = analisarNotas(aluno, comp, c);
    const freq = analisarFreq(aluno, comp, c);
    porComp[comp] = { notas, freq };
    if (ORDEM_FREQ[freq.status] > ORDEM_FREQ[pior]) pior = freq.status;
    if (ORDEM_NOTA[notas.status] > ORDEM_NOTA[piorNota]) piorNota = notas.status;
    if (notas.media !== null) {
      somaMedias += notas.media;
      nMedias++;
    }
    if (freq.media !== null) {
      somaFreq += freq.media;
      nFreq++;
    }
  }
  const mediaGeral = nMedias ? somaMedias / nMedias : null;
  const freqGeral = nFreq ? somaFreq / nFreq : null;
  const faltasPctGeral = freqGeral === null ? null : 100 - freqGeral;
  const mediaFinalFechada = comps.every((k) => porComp[k].notas.restantes === 0 && porComp[k].notas.n > 0);
  const todosAprovados = comps.every((k) => porComp[k].notas.status === "aprovado");
  let situacao;
  if (pior === "reprovado") situacao = "reprovado-falta";
  else if (piorNota === "reprovado") situacao = "reprovado";
  else if (comps.some((k) => porComp[k].notas.status === "recuperacao")) situacao = "recuperacao";
  else if (todosAprovados) situacao = "aprovado";
  else if (piorNota === "sem-dados" && pior === "sem-dados") situacao = "sem-dados";
  else situacao = "andamento";
  const finais = comps.filter((k) => porComp[k].notas.final || porComp[k].freq.final);
  let resultadoFinal = null;
  if (finais.length) {
    const nota = finais.some((k) => porComp[k].notas.final && porComp[k].notas.status === "reprovado");
    const falta = finais.some((k) => porComp[k].freq.final && porComp[k].freq.status === "reprovado");
    const rec = finais.some((k) => porComp[k].notas.final && porComp[k].notas.status === "recuperacao");
    const rotulo = nota && falta ? "Reprovado por nota e por falta" : nota ? "Reprovado por nota" : falta ? "Reprovado por falta" : rec ? "Em recuperação" : "Aprovado";
    resultadoFinal = { tipo: nota && falta ? "ambos" : nota ? "nota" : falta ? "falta" : rec ? "recuperacao" : "aprovado", rotulo, reprovado: nota || falta, comps: finais };
  }
  return { porComp, freqStatus: pior, notaStatus: piorNota, mediaGeral, freqGeral, faltasPctGeral, mediaFinalFechada, situacao, resultadoFinal };
}

/* ---------- classificação rápida do aluno ---------- */

export const ehUrgente = (r) => ["reprovado", "reprovado-falta"].includes(r.situacao) || ["reprovado", "critica"].includes(r.freqStatus);
export const ehAtencao = (r) => !ehUrgente(r) && (r.situacao === "recuperacao" || r.freqStatus === "atencao" || r.notaStatus === "risco");

/* ---------- alertas ---------- */

export function gerarAlertas(alunos, c) {
  const criticos = [];
  const avisos = [];
  for (const a of alunos) {
    const r = resumoAluno(a, c);
    for (const comp of Object.keys(r.porComp)) {
      const { notas, freq } = r.porComp[comp];
      const nomeComp = COMPONENTES[comp].curto;
      if (freq.status === "reprovado" || freq.status === "critica") {
        criticos.push({ aluno: a, comp, tipo: "falta", gravidade: freq.status === "reprovado" ? 2 : 1, texto: `${nomeComp}: ${freq.texto}` });
      } else if (freq.status === "atencao") {
        avisos.push({ aluno: a, comp, tipo: "falta", texto: `${nomeComp}: ${freq.texto}` });
      }
      if (notas.status === "reprovado") {
        criticos.push({ aluno: a, comp, tipo: "nota", gravidade: 2, texto: `${nomeComp}: ${notas.texto}` });
      } else if (notas.status === "recuperacao") {
        avisos.push({ aluno: a, comp, tipo: "nota", texto: `${nomeComp}: ${notas.texto}` });
      } else if (notas.status === "risco") {
        avisos.push({ aluno: a, comp, tipo: "nota", texto: `${nomeComp}: ${notas.texto}` });
      } else if (notas.media !== null && notas.media < c.media && notas.status !== "aprovado") {
        avisos.push({ aluno: a, comp, tipo: "nota", texto: `${nomeComp}: média ${notas.media.toFixed(1).replace(".", ",")} abaixo de ${c.media}` });
      }
    }
  }
  criticos.sort((x, y) => y.gravidade - x.gravidade || x.aluno.nome.localeCompare(y.aluno.nome));
  avisos.sort((x, y) => x.aluno.nome.localeCompare(y.aluno.nome));
  return { criticos, avisos };
}

/* ---------- destaques ---------- */

export function rankingComponente(alunos, comp, c, turma = "todas") {
  return alunos
    .filter((a) => componentesDaTurma(a.turma).includes(comp) && (turma === "todas" || a.turma === turma))
    .map((a) => ({ aluno: a, notas: analisarNotas(a, comp, c), freq: analisarFreq(a, comp, c) }))
    .filter((x) => x.notas.media !== null)
    .sort((x, y) => y.notas.media - x.notas.media || (y.freq.media ?? 0) - (x.freq.media ?? 0));
}

/* ---------- levantamento dos diários ---------- */

export function levantamento(alunos, c) {
  const linhas = [];
  for (const t of TURMAS) {
    const doTurma = alunos.filter((a) => a.turma === t.codigo);
    for (const comp of t.componentes) {
      for (const tipo of ["notas", "frequencia"]) {
        const periodos = [];
        for (let p = 1; p <= c.periodos; p++) {
          const ini = inicioDe(t.codigo, comp, c);
          if (p < ini) {
            periodos.push({ p, com: 0, total: doTurma.length, estado: "fora" });
            continue;
          }
          let com = 0;
          for (const a of doTurma) {
            const d = a.dados?.[comp] || {};
            const tem = tipo === "notas" ? isNum(d.notas?.[p]) : isNum(d.freq?.[p]) || isNum(d.faltas?.[p]);
            if (tem) com++;
          }
          const total = doTurma.length;
          let estado = "vazio";
          if (total && com === total) estado = "completo";
          else if (com > 0) estado = "parcial";
          periodos.push({ p, com, total, estado });
        }
        linhas.push({ turma: t.codigo, serie: t.serie, comp, tipo, periodos });
      }
    }
  }
  const celulas = linhas.flatMap((l) => l.periodos).filter((x) => x.estado !== "fora");
  const completas = celulas.filter((x) => x.estado === "completo").length;
  const parciais = celulas.filter((x) => x.estado === "parcial").length;
  return { linhas, total: celulas.length, completas, parciais, pct: celulas.length ? Math.round((completas / celulas.length) * 100) : 0 };
}

export const fmt1 = (v) => (v === null || v === undefined ? "—" : Number(v).toFixed(1).replace(".", ","));
