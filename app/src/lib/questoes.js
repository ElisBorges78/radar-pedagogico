import gerais from "../data/questoes/gerais";
import abdi from "../data/questoes/abdi";
import policia from "../data/questoes/policia";
import extra from "../data/questoes/extra";
import extra2 from "../data/questoes/extra2";

export const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");

// Embaralha as alternativas das questões (de forma fixa) para a resposta certa não cair sempre na mesma letra.
function misturarAlternativas([m, k, q, o, r, e], n) {
  const idx = o.map((_, i) => i);
  let s = Math.imul(n + 1, 2654435761) >>> 0;
  for (let i = idx.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = (s >>> 8) % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return [m, k, q, idx.map((i) => o[i]), idx.indexOf(r), e];
}

export const BANCO = [...gerais, ...abdi, ...policia, ...extra, ...extra2].map(misturarAlternativas).map(([m, k, q, o, r, e], i) => ({
  id: `q${i}`,
  m,
  k: k.split("|").map((x) => x.trim()).filter(Boolean),
  q,
  o,
  r,
  e,
}));

const MATERIAS = [
  [/processual penal/, "dpp"],
  [/direito penal|^penal/, "dpenal"],
  [/direito administrativo/, "dadm"],
  [/direito constitucional/, "dconst"],
  [/legislacao especial|legislacao penal especial/, "legesp"],
  [/direitos humanos/, "dh"],
  [/medicina legal/, "ml"],
  [/criminologia/, "crim"],
  [/historia/, "historia"],
  [/geografia/, "geografia"],
  [/portugues/, "portugues"],
  [/informatica/, "informatica"],
  [/raciocinio|logica/, "raciocinio"],
  [/contabil/, "contabilidade"],
  [/estatistic/, "estatistica"],
  [/institucion/, "institucional"],
  [/administra|gestao|conhecimentos especificos/, "administracao"],
];

export function chaveMateria(nome) {
  const n = norm(nome);
  const achou = MATERIAS.find(([re]) => re.test(n));
  return achou ? achou[1] : null;
}

export const NOME_MATERIA = {
  portugues: "Língua Portuguesa",
  informatica: "Informática",
  raciocinio: "Raciocínio Lógico",
  contabilidade: "Contabilidade",
  estatistica: "Estatística",
  administracao: "Administração",
  institucional: "Conhecimentos Institucionais",
  dpenal: "Direito Penal",
  dpp: "Direito Processual Penal",
  dadm: "Direito Administrativo",
  dconst: "Direito Constitucional",
  legesp: "Legislação Especial",
  dh: "Direitos Humanos",
  ml: "Medicina Legal",
  crim: "Criminologia",
  historia: "História do Maranhão",
  geografia: "Geografia do Maranhão",
};

const textoTopico = (t) => norm(`${t?.titulo || ""} ${t?.detalhe || ""}`);

export function combina(questao, topico) {
  const txt = textoTopico(topico);
  return questao.k.some((k) => txt.includes(k));
}

/** Questões do banco que cobrem exatamente aquele tópico da matéria. */
export function questoesDoTopico(disciplinaNome, topico) {
  const chave = chaveMateria(disciplinaNome);
  if (!chave) return [];
  return BANCO.filter((q) => q.m === chave && combina(q, topico));
}

// Quantidade de questões por matéria nas provas dos editais conhecidos (escalada para 60+ questões).
const PRESETS = [
  {
    nome: "ABDI — Processo Seletivo 01/2026 (60 questões, como no edital)",
    teste: (t) => /abdi|desenvolvimento industrial/i.test(t),
    pesos: { portugues: 8, raciocinio: 6, informatica: 6, institucional: 20, administracao: 20 },
    topicos: { institucional: [4, 4, 8, 4] },
  },
  {
    nome: "Polícia Civil do Maranhão — proporção do edital (61 questões)",
    teste: (t) => /pol[ií]cia civil do maranh|pcma/i.test(t),
    pesos: {
      portugues: 6, informatica: 7, raciocinio: 4, contabilidade: 4, estatistica: 2, administracao: 2, historia: 1, geografia: 1,
      dpenal: 6, dpp: 5, dadm: 5, dconst: 5, legesp: 5, dh: 3, ml: 3, crim: 2,
    },
  },
];

function embaralharEstavel(lista, semente) {
  let s = 0;
  for (const c of String(semente || "x")) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Monta o simulado do plano: questões escolhidas por matéria, distribuídas como no edital
 * (ou proporcionais ao número de tópicos quando o edital não é um dos conhecidos).
 */
export function montarSimulado(disciplinas, titulo, total = 60) {
  const preset = PRESETS.find((p) => p.teste(titulo || ""));
  const mats = disciplinas
    .map((d, di) => ({ di, nome: d.nome, chave: chaveMateria(d.nome), topicos: d.topicos || [] }))
    .filter((m) => m.chave && BANCO.some((q) => q.m === m.chave));

  let alvo = {};
  if (preset) {
    for (const m of mats) if (preset.pesos[m.chave]) alvo[m.di] = preset.pesos[m.chave];
  } else if (mats.length) {
    const soma = mats.reduce((s, m) => s + m.topicos.length, 0) || 1;
    let usados = 0;
    for (const m of mats) {
      alvo[m.di] = Math.max(1, Math.round((m.topicos.length / soma) * total));
      usados += alvo[m.di];
    }
    // acerta o total
    const ordem = [...mats].sort((a, b) => b.topicos.length - a.topicos.length);
    let i = 0;
    while (usados !== total && i < 500) {
      const m = ordem[i % ordem.length];
      if (usados < total) {
        alvo[m.di]++;
        usados++;
      } else if (alvo[m.di] > 1) {
        alvo[m.di]--;
        usados--;
      }
      i++;
    }
  }

  const questoes = [];
  const distribuicao = [];
  const usadas = new Set();

  for (const m of mats) {
    const n = alvo[m.di];
    if (!n) continue;
    const pool = BANCO.filter((q) => q.m === m.chave);
    // cada questão vai para o primeiro tópico do plano que ela cobre
    const porTopico = m.topicos.map(() => []);
    const soltas = [];
    for (const q of pool) {
      const ti = m.topicos.findIndex((t) => combina(q, t));
      if (ti >= 0) porTopico[ti].push(q);
      else soltas.push(q);
    }
    const comQuestoes = porTopico.map((l, ti) => ({ ti, l })).filter((x) => x.l.length);
    const pesosTopico = preset?.topicos?.[m.chave];
    const quota = new Map();
    if (pesosTopico && pesosTopico.length === m.topicos.length) {
      comQuestoes.forEach(({ ti, l }) => quota.set(ti, Math.min(l.length, pesosTopico[ti])));
    } else {
      // distribui por igual entre os tópicos que têm questões, em rodízio
      let restante = n;
      const fila = comQuestoes.map((x) => ({ ...x, pegas: 0 }));
      while (restante > 0 && fila.some((f) => f.pegas < f.l.length)) {
        for (const f of fila) {
          if (restante > 0 && f.pegas < f.l.length) {
            f.pegas++;
            restante--;
          }
        }
      }
      fila.forEach((f) => quota.set(f.ti, f.pegas));
    }
    const escolhidas = [];
    for (const { ti, l } of comQuestoes) {
      const q = quota.get(ti) || 0;
      escolhidas.push(...embaralharEstavel(l, `${titulo}-${m.di}-${ti}`).slice(0, q).map((x) => ({ ...x, di: m.di, ti })));
    }
    // se faltar, completa com o que sobrou da matéria
    if (escolhidas.length < n) {
      const ids = new Set(escolhidas.map((x) => x.id));
      const resto = [...porTopico.flatMap((l, ti) => l.map((q) => ({ ...q, ti }))), ...soltas.map((q) => ({ ...q, ti: -1 }))].filter((q) => !ids.has(q.id));
      escolhidas.push(...resto.slice(0, n - escolhidas.length).map((x) => ({ ...x, di: m.di })));
    }
    const final = escolhidas.slice(0, n).filter((q) => !usadas.has(q.id));
    final.forEach((q) => usadas.add(q.id));
    questoes.push(...final);
    distribuicao.push({ di: m.di, nome: m.nome, n: final.length, alvo: n });
  }

  const semBanco = disciplinas.filter((d) => {
    const c = chaveMateria(d.nome);
    return !c || !BANCO.some((q) => q.m === c);
  });

  return {
    questoes,
    distribuicao,
    oficial: Boolean(preset),
    rotulo: preset ? preset.nome : `Distribuído pelo peso de cada matéria no seu edital (${questoes.length} questões)`,
    semBanco: semBanco.map((d) => d.nome),
  };
}

/** Todas as questões do banco que servem às matérias do plano, já ligadas ao tópico que cobrem (ti = -1 se nenhum). */
export function bancoDoPlano(disciplinas) {
  const saida = [];
  disciplinas.forEach((d, di) => {
    const chave = chaveMateria(d.nome);
    if (!chave) return;
    for (const q of BANCO) {
      if (q.m !== chave) continue;
      saida.push({ ...q, di, ti: (d.topicos || []).findIndex((t) => combina(q, t)) });
    }
  });
  return saida;
}

/**
 * Monta uma rodada de treino de reforço: primeiro o que o aluno errou, depois os tópicos com
 * acerto baixo, depois o que estudou sem praticar, depois o que ainda não praticou.
 */
export function montarReforco(disciplinas, exercicios, prog, vistas, quantidade = 10, semente = 0) {
  const pool = bancoDoPlano(disciplinas);
  const jaVistas = new Set(vistas || []);
  const simResp = exercicios?._sim?.respostas || {};

  const prioridade = (q) => {
    if (simResp[q.id] !== undefined && simResp[q.id] !== q.r) return 0;
    if (q.ti < 0) return 3;
    const e = exercicios?.[`${q.di}-${q.ti}`];
    const feitas = Number(e?.feitas) || 0;
    const pct = feitas ? (Math.min(feitas, Number(e?.acertos) || 0) / feitas) * 100 : null;
    if (feitas && pct < 70) return 1;
    if (!feitas && prog?.[`${q.di}-${q.ti}`]) return 2;
    if (!feitas) return 3;
    return 4;
  };

  let candidatas = pool.filter((q) => !jaVistas.has(q.id));
  const reiniciou = candidatas.length < Math.min(quantidade, pool.length);
  if (reiniciou) candidatas = pool;

  const ordenadas = embaralharEstavel(candidatas, `reforco-${semente}`)
    .map((q) => ({ q, p: prioridade(q) }))
    .sort((a, b) => a.p - b.p)
    .map((x) => x.q);

  const escolhidas = [];
  const porTopico = new Map();
  for (const q of ordenadas) {
    if (escolhidas.length >= quantidade) break;
    const k = `${q.di}-${q.ti}`;
    if ((porTopico.get(k) || 0) >= 2) continue;
    porTopico.set(k, (porTopico.get(k) || 0) + 1);
    escolhidas.push(q);
  }
  for (const q of ordenadas) {
    if (escolhidas.length >= quantidade) break;
    if (!escolhidas.includes(q)) escolhidas.push(q);
  }
  return { questoes: escolhidas, reiniciou, totalBanco: pool.length };
}
