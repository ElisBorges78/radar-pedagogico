// Monta a apresentação do PLA coletivo no mesmo formato dos slides de aula (capa, números, gráficos, cartões, atividade).
import { TEMAS_PLANO, consolidarDocumentos } from "./documentos.js";
import { CORES, barrasEmpilhadas, barrasHorizontais } from "./graficoImagem.js";

export const PERGUNTAS = {
  objetivos: "As metas estão claras para todos? O que cada componente vai ajudar a alcançar?",
  conteudos: "Quais conteúdos podem ser trabalhados juntos entre os componentes?",
  metodologias: "Que estratégia de aula já deu certo e pode ser compartilhada com a equipe?",
  interdisciplinar: "Quais projetos em conjunto podem sair do papel neste período?",
  avaliacao: "Os instrumentos de avaliação combinam com o que foi ensinado? O que ajustar?",
  recuperacao: "Quem precisa de reforço agora e quem pode assumir cada ação?",
  inclusao: "As adaptações para estudantes com laudo estão sendo aplicadas em todas as aulas?",
  recursos: "Os materiais e equipamentos atendem ao que foi planejado? O que falta?",
  calendario: "Os prazos e datas combinados cabem na rotina de todos?",
  encaminhamentos: "Quem fica responsável por cada combinado, e até quando?",
  formacao: "Que tipo de formação ou apoio a equipe pede neste momento?",
  indicadores: "O que esses números dizem sobre o que precisamos mudar?",
};

const nomeCurto = (n, max = 30) => {
  const s = String(n).replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
};
const curto = (t, max = 150) => {
  const s = String(t).replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const corte = s.slice(0, max).replace(/\s+\S*$/, "");
  return `${corte}…`;
};
const br = (v) => Number(v).toLocaleString("pt-BR");


// Datas citadas nos documentos (ex.: "18/11 — Preparação para a feira") viram um cronograma.
const RE_DATA = /\b(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/;
export function cronogramaDe(docs, temas) {
  const fontes = [...temas.flatMap((x) => x.itens.map((i) => i.frase)), ...docs.flatMap((d) => [...(d.acoes || []), ...(d.resumo || [])])];
  const vistos = new Set();
  const linhas = [];
  for (const f of fontes) {
    const m = String(f).match(RE_DATA);
    if (!m) continue;
    const resto = curto(String(f).replace(m[0], "").replace(/^[\s:;,.\-–—]+|\s+(?:de|em|no|na|dia)\s*$/gi, "").replace(/\s+/g, " ").trim(), 110);
    const dia = m[1];
    if (!resto || resto.length < 6 || vistos.has(dia + resto.slice(0, 20))) continue;
    vistos.add(dia + resto.slice(0, 20));
    linhas.push([dia, resto.charAt(0).toUpperCase() + resto.slice(1)]);
    if (linhas.length === 7) break;
  }
  return linhas;
}

// Escolha de tópicos: cada item tem uma chave; o que estiver na lista de "desmarcados" fica de fora dos slides.
export function chavesDe(docs = []) {
  const k = ["s|graficos"];
  for (const d of docs) {
    k.push(`d|${d.id}`);
    for (const t of d.temas || []) {
      k.push(`t|${d.id}|${t.id}`);
      t.frases.forEach((_, i) => k.push(`f|${d.id}|${t.id}|${i}`));
    }
    (d.resumo || []).forEach((_, i) => k.push(`r|${d.id}|${i}`));
    (d.acoes || []).forEach((_, i) => k.push(`a|${d.id}|${i}`));
  }
  return k;
}

export function filtrarDocs(docs = [], off = new Set()) {
  return docs.filter((d) => !off.has(`d|${d.id}`)).map((d) => ({
    ...d,
    temas: (d.temas || []).filter((t) => !off.has(`t|${d.id}|${t.id}`))
      .map((t) => ({ ...t, frases: t.frases.filter((_, i) => !off.has(`f|${d.id}|${t.id}|${i}`)) }))
      .filter((t) => t.frases.length),
    resumo: (d.resumo || []).filter((_, i) => !off.has(`r|${d.id}|${i}`)),
    acoes: (d.acoes || []).filter((_, i) => !off.has(`a|${d.id}|${i}`)),
  }));
}

let seq = 0;
const novo = (o) => ({ id: `p${Date.now().toString(36)}${(seq += 1)}`, pontos: [], ...o });


// ---- Tópicos digitados pelo usuário: o site procura cada um nos documentos antes de montar os slides ----
export const MAX_TOPICOS = 15;
const semAc = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const POUCO = new Set("a o as os um uma de da do das dos em na no nas nos por para com sem sobre e ou que se ao aos como mais ser sao".split(" "));

export function listarTopicos(texto = "") {
  const vistos = new Set();
  const out = [];
  for (const bruta of String(texto).split(/\n+/)) {
    const t = bruta.replace(/^[\s\-•·*\d.)]+(?=\S)/, "").replace(/\s+/g, " ").trim();
    if (t.length < 2 || vistos.has(semAc(t))) continue;
    vistos.add(semAc(t));
    out.push(t);
    if (out.length === MAX_TOPICOS) break;
  }
  return out;
}

// Todos os trechos que o site guardou de cada documento (arquivos antigos só têm os trechos principais).
export function trechosDoDocumento(d) {
  if (d.trechos?.length) return d.trechos;
  const l = [...(d.resumo || []), ...(d.acoes || []), ...(d.temas || []).flatMap((t) => t.frases || [])];
  return l.filter((v, i) => l.indexOf(v) === i);
}

export function buscarTopico(topico, docs = [], max = 5) {
  const palavras = semAc(topico).match(/[a-z0-9]{2,}/g) || [];
  let chave = palavras.filter((w) => !POUCO.has(w));
  if (!chave.length) chave = palavras;
  if (!chave.length) return [];
  const raiz = chave.map((w) => (w.length > 5 ? w.slice(0, Math.max(4, w.length - 4)) : w));
  const exige = chave.length <= 2 ? chave.length : Math.ceil(chave.length * 0.6);
  const frase = semAc(topico).replace(/\s+/g, " ").trim();
  const achados = [];
  const vistos = new Set();
  docs.forEach((d) => trechosDoDocumento(d).forEach((f, ordem) => {
    const k = semAc(f);
    if (vistos.has(k)) return;
    const ws = k.match(/[a-z0-9]+/g) || [];
    const n = raiz.filter((r) => ws.some((w) => (r.length <= 3 ? w === r : w.startsWith(r)))).length;
    if (n < exige) return;
    vistos.add(k);
    achados.push({ frase: f, doc: d.nome, nota: n * 10 + (k.includes(frase) ? 20 : 0) - Math.min(f.length, 300) / 100, ordem });
  }));
  return achados.sort((a, b) => b.nota - a.nota || a.ordem - b.ordem).slice(0, max).map(({ frase: f, doc }) => ({ frase: f, doc }));
}

export function verificarTopicos(texto, docs) {
  return listarTopicos(texto).map((topico) => ({ topico, achados: buscarTopico(topico, docs) }));
}

function montarPorTopicos({ titulo, topicos, opcoes = {} }) {
  const nome = (titulo || "").trim() || "PLA coletivo";
  const ano = new Date().getFullYear();
  const slides = [
    novo({ tipo: "capa", titulo: nome, rotulo: "Planejamento coletivo", subtitulo: `Encontro com os professores  ·  ${ano}`, pontos: [] }),
    novo({ tipo: "agenda", titulo: "O que vamos ver hoje", pontos: topicos.map((t) => t.titulo) }),
  ];
  if (opcoes.graficos !== false && topicos.length > 1) {
    const dados = topicos.map((t) => ({ nome: curto(t.titulo, 28), valor: t.pontos.length }));
    slides.push(novo({
      tipo: "grafico",
      titulo: "Quanto cada tópico aparece",
      legenda: "Trechos dos documentos que falam de cada tópico.",
      alt: `Gráfico de barras: ${dados.map((x) => `${x.nome} ${x.valor}`).join("; ")}.`,
      imagem: barrasHorizontais(dados),
      pontos: [],
    }));
  }
  topicos.forEach((t) => slides.push(novo({ tipo: "conteudo", titulo: t.titulo, pontos: t.pontos.map((f) => curto(f, 150)).slice(0, 4) })));
  slides.push(novo({ tipo: "fim", titulo: "Vamos conversar?", pontos: [] }));
  return slides;
}

export function montarSlidesPla({ docs = [], titulo, opcoes = {}, topicos }) {
  if (topicos?.length) return montarPorTopicos({ titulo, topicos, opcoes });
  const nome = (titulo || "").trim() || "PLA coletivo";
  const ano = new Date().getFullYear();
  const { temas } = consolidarDocumentos(docs, TEMAS_PLANO);
  const slides = [];

  const totais = {
    palavras: docs.reduce((a, d) => a + (d.palavras || 0), 0),
    trechos: docs.reduce((a, d) => a + (d.frases || 0), 0),
    acoes: docs.reduce((a, d) => a + (d.acoes?.length || 0), 0),
  };

  // Gráficos
  const porDoc = (() => {
    const top = temas.slice(0, 5);
    const linhas = docs.slice(-7).map((d) => {
      const l = { nome: nomeCurto(d.nome, 26) };
      for (const x of top) l[x.id] = (d.temas || []).find((y) => y.id === x.id)?.total || 0;
      return l;
    }).filter((l) => top.some((x) => l[x.id] > 0));
    return { linhas, series: top.map((x, i) => ({ id: x.id, nome: x.titulo, cor: CORES[i % CORES.length] })) };
  })();
  const palavras = (() => {
    const m = new Map();
    for (const d of docs) {
      const lista = d.chavesN || (d.chaves || []).map((w, i) => [w, Math.max(8 - i, 1)]);
      for (const [w, n] of lista) m.set(w, (m.get(w) || 0) + n);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, v]) => ({ nome: n, valor: v }));
  })();

  // Estrutura (a agenda lista só o que existe)
  const cronograma = cronogramaDe(docs, temas);
  const agenda = ["Tudo o que reunimos", temas.length ? "Assuntos mais citados" : null, cronograma.length ? "Cronograma" : null, totais.acoes ? "Ações e combinados" : null, "Para conversar em equipe"].filter(Boolean);

  slides.push(novo({ tipo: "capa", titulo: nome, rotulo: "Planejamento coletivo", subtitulo: `Encontro com os professores  ·  ${ano}`, pontos: [] }));
  slides.push(novo({ tipo: "agenda", titulo: "O que vamos ver hoje", pontos: agenda }));
  slides.push(novo({
    tipo: "numeros",
    titulo: "Tudo o que reunimos",
    numeros: [
      { valor: br(docs.length), rotulo: docs.length === 1 ? "documento analisado" : "documentos analisados" },
      { valor: br(totais.palavras), rotulo: "palavras lidas" },
      { valor: br(temas.length), rotulo: "assuntos encontrados" },
      { valor: br(totais.acoes), rotulo: totais.acoes === 1 ? "ação encontrada" : "ações encontradas" },
    ],
    pontos: [],
  }));

  if (temas.length) {
    const top = temas[0];
    slides.push(novo({
      tipo: "grafico",
      titulo: "Assuntos mais citados",
      legenda: `Quanto maior a barra, mais o assunto aparece nos documentos. Trechos por assunto.`,
      alt: `Gráfico de barras: ${temas.slice(0, 8).map((x) => `${x.titulo} ${x.total}`).join("; ")}.`,
      imagem: barrasHorizontais(temas.slice(0, 8).map((x) => ({ nome: x.titulo, valor: x.total }))),
      pontos: [],
    }));
    slides.push(novo({ tipo: "destaque", titulo: "Ideia-chave", pontos: [`O assunto que mais aparece é ${top.titulo.toLowerCase()}, com ${top.total} trecho${top.total === 1 ? "" : "s"} nos documentos.`] }));
    if (porDoc.linhas.length > 1) {
      slides.push(novo({
        tipo: "grafico",
        titulo: "O que cada documento trata",
        legenda: "Os cinco assuntos mais citados, separados por arquivo.",
        alt: `Gráfico de barras empilhadas por documento: ${porDoc.linhas.map((l) => `${l.nome}: ${porDoc.series.map((s) => `${s.nome} ${l[s.id]}`).join(", ")}`).join("; ")}.`,
        imagem: barrasEmpilhadas(porDoc.linhas, porDoc.series),
        pontos: [],
      }));
    }
    temas.slice(0, 4).forEach((x) => {
      const frases = x.itens.map((i) => curto(i.frase, 140)).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
      slides.push(novo({ tipo: "conteudo", titulo: x.titulo, pontos: frases }));
    });
  }

  if (palavras.length) {
    slides.push(novo({
      tipo: "grafico",
      titulo: "Palavras que mais se repetem",
      legenda: "Quantas vezes cada palavra aparece, somando todos os documentos.",
      alt: `Gráfico de barras: ${palavras.map((p) => `${p.nome} ${p.valor}`).join("; ")}.`,
      imagem: barrasHorizontais(palavras, { cor: CORES[1] }),
      pontos: [],
    }));
  }

  docs.filter((d) => d.resumo?.length).slice(-4).forEach((d) => {
    slides.push(novo({ tipo: "conteudo", titulo: `Em resumo: ${nomeCurto(d.nome, 40)}`, pontos: d.resumo.slice(0, 4).map((f) => curto(f, 130)) }));
  });

  if (cronograma.length) slides.push(novo({ tipo: "tabela", titulo: "Cronograma", colunas: ["Data", "O que acontece"], linhas: cronograma, pontos: [] }));

  const acoes = docs.flatMap((d) => d.acoes || []).filter((v, i, a) => a.indexOf(v) === i).slice(0, 5);
  if (acoes.length) slides.push(novo({ tipo: "atividade", titulo: "Ações e combinados", pontos: acoes.map((a) => curto(a, 130)) }));

  const debate = temas.slice(0, 5).filter((x) => PERGUNTAS[x.id]).map((x) => PERGUNTAS[x.id]);
  slides.push(novo({ tipo: "atividade", titulo: "Para conversar em equipe", pontos: debate.length ? debate : ["O que já funciona bem e deve continuar?", "Onde estamos com mais dificuldade?", "Quem precisa de apoio agora, e de que tipo?"] }));

  if (temas.length) slides.push(novo({ tipo: "resumo", titulo: "Para fixar", pontos: temas.slice(0, 5).map((x) => `${x.titulo}: ${x.total} trecho${x.total === 1 ? "" : "s"} nos documentos`) }));
  slides.push(novo({ tipo: "fim", titulo: "Vamos conversar?", pontos: [] }));
  return opcoes.graficos === false ? slides.filter((x) => x.tipo !== "grafico") : slides;
}
