// Monta a lista de slides a partir do assunto, dos tópicos e do conteúdo que o professor fornece.
// Tipos de slide: capa, agenda, conteudo, destaque, atividade, resumo, fim.
import { ITENS, DECKS, RELACIONADOS, itemPorId } from "./slidesBanco.js";

export const MIN_SLIDES = 6; // capa, agenda, 1 de conteúdo, atividade, resumo e encerramento
export const MAX_SLIDES = 40;
export const PADRAO_SLIDES = 12;
export const limitarTotal = (n) => Math.min(MAX_SLIDES, Math.max(MIN_SLIDES, Math.round(Number(n)) || PADRAO_SLIDES));

// Maior tamanho de letra (pt) em que a lista de pontos cabe na caixa; vale para o arquivo e para a tela.
export function tamanhoLista(pontos, largura, altura, max = 28, min = 16) {
  for (let sz = max; sz >= min; sz -= 2) {
    const util = (largura - 0.7) * 72;
    const aft = sz * 0.5;
    let total = 0;
    for (const p of pontos) total += Math.max(1, Math.ceil((String(p).length * sz * 0.5) / util)) * sz * 1.2 + aft;
    if (total <= altura * 72 * 0.95) return sz;
  }
  return min;
}

// Cores: `escuro` = capa, destaque e fim; `claro` = slides de conteúdo.
export const ESTILOS = [
  { id: "tecnologia", nome: "Tecnologia", descricao: "Azul-noite com ciano e laranja", escuro: "0F1B2D", textoEscuro: "F4F7FB", destaque: "22D3EE", destaque2: "FF8A3D", claro: "F4F7FB", textoClaro: "0F1B2D", marca: "0B5C73", suave: "5A6572", cartao: "FFFFFF", linha: "D5DEE8" },
  { id: "natureza", nome: "Verde-água", descricao: "Verde-água com amarelo, mais acolhedor", escuro: "0B5A5A", textoEscuro: "FFFFFF", destaque: "FFD166", destaque2: "9BE7D8", claro: "FBF8F1", textoClaro: "1B2A2A", marca: "0B6E6E", suave: "55605F", cartao: "FFFFFF", linha: "E0D9C8" },
  { id: "energia", nome: "Laranja", descricao: "Laranja forte com fundo quente", escuro: "7A3205", textoEscuro: "FFF8F0", destaque: "FFD27A", destaque2: "FFFFFF", claro: "FFF8F0", textoClaro: "2A1A0E", marca: "A84A08", suave: "6B5648", cartao: "FFFFFF", linha: "EBD9C6" },
  { id: "iema", nome: "Modelo IEMA", descricao: "Dourado, vinho e verde, com faixas geométricas", ornamento: true, escuro: "3A160B", textoEscuro: "FFF3D6", destaque: "F5B433", destaque2: "2F7A44", claro: "FBEFD2", textoClaro: "2B1208", marca: "8A1C12", suave: "6B3F24", cartao: "FFF9EA", linha: "D9A441", verde: "1F5A36" },
];
// "Termo: explicação" → o termo aparece em negrito, o que ajuda a bater o olho no que importa.
export function partirTermo(p) {
  const m = String(p).match(/^([^:.!?]{2,36}):\s+(\S[\s\S]*)$/);
  return m && m[1].trim().split(/\s+/).length <= 4 ? [m[1].trim(), m[2]] : [null, String(p)];
}

// Slides de conteúdo com 2 a 4 pontos curtos viram cartões lado a lado (em slides alternados); os demais, lista. Com imagem, texto + imagem.
export function layoutConteudo(pontos, temImagem, idx = 0) {
  if (temImagem) return "imagem";
  if (idx % 2 === 1) return "lista"; // alterna cartões e lista para a apresentação não ficar repetitiva
  const n = pontos.length;
  if (n >= 2 && n <= 4 && pontos.every((p) => p.length <= (n === 4 ? 110 : 150))) return "cartoes";
  return "lista";
}

// Medidas (em polegadas, no palco de 13,33 × 7,5) usadas igualmente pela tela e pelo arquivo .pptx.
export function geometriaCartoes(pontos) {
  const n = pontos.length;
  const X = 0.95, Y = 1.95, W = 11.6, H = 4.75, G = 0.3;
  const itens = pontos.map((_, i) => {
    if (n === 4) {
      const w = (W - G) / 2, h = (H - G) / 2;
      const x = X + (i % 2) * (w + G), y = Y + Math.floor(i / 2) * (h + G);
      return { x, y, w, h, selo: { x: x + 0.3, y: y + 0.3 }, texto: { x: x + 1.1, y: y + 0.2, w: w - 1.4, h: h - 0.4, anchor: "ctr" } };
    }
    const w = (W - G * (n - 1)) / n;
    const x = X + i * (w + G);
    return { x, y: Y, w, h: H, selo: { x: x + 0.35, y: Y + 0.35 }, texto: { x: x + 0.35, y: Y + 1.25, w: w - 0.7, h: H - 1.55, anchor: "t" } };
  });
  const sz = Math.min(...pontos.map((p, i) => tamanhoLista([p], itens[i].texto.w + 0.7, itens[i].texto.h, 26, 14)));
  return { itens, sz };
}

// Faixas geométricas do "Modelo IEMA": triângulos alternados no topo e na base, faixa verde de rodapé e (nos slides claros) o banner dourado do título.
// Medidas em polegadas, iguais na tela e no arquivo .pptx.
export function decoracao(tipo, E) {
  const W = 13.333;
  const cores = [E.marca, E.destaque, E.verde, E.destaque2];
  const faixa = (y, h) => {
    const n = 20;
    const w = W / n;
    const l = [];
    for (let i = 0; i < n; i += 1) {
      l.push({ geom: "triangle", x: i * w, y, w, h, cor: cores[i % 4] });
      if (i < n - 1) l.push({ geom: "triangle", inv: true, x: i * w + w / 2, y, w, h, cor: cores[(i + 2) % 4] });
    }
    return l;
  };
  const l = [
    ...faixa(0, 0.3),
    { geom: "rect", x: 0, y: 0.3, w: W, h: 0.05, cor: E.destaque },
    ...faixa(6.9, 0.2),
    { geom: "rect", x: 0, y: 7.1, w: W, h: 0.4, cor: E.verde },
  ];
  if (!["capa", "fim", "destaque"].includes(tipo)) l.push({ geom: "roundRect", x: 0.7, y: 0.5, w: 11.93, h: 1.0, cor: E.destaque, adj: 18000 });
  return l;
}

export const estiloInfo = (id) => ESTILOS.find((e) => e.id === id) || ESTILOS[0];

const FIXOS = 5; // capa, agenda, atividade, resumo, fim

export const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const limpa = (t) => String(t || "").replace(/\s+/g, " ").trim();
const maiuscula = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
let seq = 0;
// Ilustrações prontas para os tópicos do banco (arquivos em /static).
const ARTES = {
  "ia-o-que-e": "/static/gen_slide-ia-geral-b24177.jpg",
  "ia-dados": "/static/gen_slide-ia-dados-bafef5.jpg",
  "ia-aprendizado": "/static/gen_slide-ia-aprendizado-e9b1b0.jpg",
  "ia-redes": "/static/gen_slide-ia-redes-678e0f.jpg",
  "ia-visao": "/static/gen_slide-ia-visao-19cb99.jpg",
  "ia-generativa": "/static/gen_slide-ia-generativa-edcbd2.jpg",
  "ia-dia-a-dia": "/static/gen_slide-ia-dia-a-dia-f4378a.jpg",
  "ia-etica": "/static/gen_slide-ia-etica-6a88cb.jpg",
  "ia-profissoes": "/static/gen_slide-ia-profissoes-8d5700.jpg",
  "rob-o-que-e": "/static/gen_slide-rob-geral-2c0fb8.jpg",
  "rob-tipos": "/static/gen_slide-rob-tipos-787ab9.jpg",
  "rob-partes": "/static/gen_slide-rob-partes-adfa11.jpg",
  "rob-eletricidade": "/static/gen_slide-rob-eletricidade-cb4ef0.jpg",
  "rob-sensores": "/static/gen_slide-rob-sensores-2a89d2.jpg",
  "rob-atuadores": "/static/gen_slide-rob-atuadores-10acc2.jpg",
  "rob-controlador": "/static/gen_slide-rob-controlador-1d69d7.jpg",
  "rob-programacao": "/static/gen_slide-rob-programacao-c74626.jpg",
  "rob-seguranca": "/static/gen_slide-rob-seguranca-eaaf89.jpg",
  "ia-rob": "/static/gen_slide-ia-rob-32ddf4.jpg",
};

const novo = (o) => ({ id: `s${Date.now().toString(36)}${(seq += 1)}`, pontos: [], ...o });

function melhorItem(texto) {
  const n = norm(texto);
  let melhor = null;
  let pontos = 0;
  for (const it of ITENS) {
    const m = n.match(it.chaves);
    if (m && m[0].length > pontos) { melhor = it; pontos = m[0].length; }
  }
  return melhor;
}

// ---------- texto livre → tópicos ----------
const pareceTitulo = (l) => l.length <= 80 && !/[.!?;:,]$/.test(l) && l.split(" ").length <= 12;

function frases(texto) {
  return limpa(texto)
    .split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ“"0-9])/)
    .map((f) => f.trim())
    .filter((f) => f.length > 3);
}

// Frase longa vira dois pontos, cortando em “;”, “ — ” ou vírgula próxima do meio.
function encurtar(f) {
  const t = f.replace(/\.$/, "");
  if (t.length <= 130) return [t];
  const meio = t.length / 2;
  const cortes = [...t.matchAll(/(;| — | – |, )/g)].map((m) => m.index + m[0].length).filter((i) => i > 40 && i < t.length - 30);
  if (!cortes.length) return [t];
  const c = cortes.sort((a, b) => Math.abs(a - meio) - Math.abs(b - meio))[0];
  const a = t.slice(0, c).replace(/[;,–—\s]+$/, "");
  const b = maiuscula(t.slice(c).trim());
  return [a, b];
}

const SO_TITULO = /^(obrigad|d[uú]vidas|refer[eê]ncias|bibliografia|agradec|fim\b|slide \d+)/i;

function topicosDeSecao(sec) {
  if (sec.livro) {
    // Trecho de livro: o título já vem separado e as frases-chave entram inteiras, sem picotar.
    const [tit, ...fr] = (sec.linhas || []).map(limpa).filter(Boolean);
    const pts = [...new Set(fr.map((f) => maiuscula(f.replace(/[.\s]+$/, ''))))].filter((f) => f.length > 20).slice(0, 5);
    if (!pts.length) return [];
    return [{ titulo: tit || maiuscula(pts[0].split(' ').slice(0, 6).join(' ')), pontos: pts }];
  }
  const linhas = (sec.linhas || []).map(limpa).filter(Boolean);
  const notas = (sec.notas || []).map(limpa).filter(Boolean);
  if (!linhas.length && !notas.length) return [];
  let titulo = "";
  let corpo = linhas;
  if (linhas.length > 1 && pareceTitulo(linhas[0])) { titulo = linhas[0]; corpo = linhas.slice(1); }
  else if (linhas.length === 1 && pareceTitulo(linhas[0]) && linhas[0].split(" ").length <= 6 && !notas.length) { return []; }
  if (SO_TITULO.test(titulo)) return [];
  const bruto = corpo.length ? corpo : notas;
  const pontos = [];
  for (const l of bruto) {
    const f = frases(l);
    for (const x of f.length ? f : [l]) pontos.push(...encurtar(x));
  }
  const unicos = [...new Set(pontos.map((p) => maiuscula(p)))].filter((p) => p.length > 2);
  if (!titulo) {
    const primeira = unicos[0] || "";
    titulo = maiuscula(primeira.split(" ").slice(0, 6).join(" ").replace(/[,;:.]+$/, ""));
  }
  if (!unicos.length) return [];
  // Cada slide leva até 5 pontos; o que sobra vira um slide de continuação.
  const out = [];
  for (let i = 0; i < unicos.length; i += 5) out.push({ titulo: i ? `${titulo} (continuação)` : titulo, pontos: unicos.slice(i, i + 5), fonte: i ? undefined : (sec.imagens || [])[0] });
  return out;
}

// ---------- livros ----------
// Num livro há trechos demais para poucos slides: fico com o intervalo de páginas pedido, dentro dele com os trechos que mais falam do assunto, e de cada trecho com as frases mais úteis.
const GENERICAS = new Set(["introducao", "nocoes", "conceito", "conceitos", "basico", "basica", "sobre", "aula", "fundamentos", "assunto", "tema", "para", "como", "geral"]);
const ABERTURA = /(introdu|conceit|definic|o que e|historia|origem|visao geral|surgimento|fundament)/;
function termosDe(consulta) {
  const t = norm(consulta).split(/[^a-z0-9]+/).filter(Boolean);
  const out = new Set();
  for (const w of t) {
    if (w === "ia") { out.add("inteligencia artificial"); continue; }
    if (w.length >= 4 && !GENERICAS.has(w)) out.add(w);
  }
  return [...out];
}
const contar = (texto, termo) => texto.split(termo).length - 1;
function frasesChave(texto, termos, max = 5) {
  const todas = String(texto).replace(/\s*\((?:[^()]*?\d{4}[^()]*)\)/g, "").replace(/PALAVRAS-CHAVE.*$/i, "").split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ“"])/).map((f) => f.replace(/\s+/g, " ").trim()).filter((f) => f.length >= 45 && f.length <= 200 && !/\(\s*[A-ZÁÉÍÓÚ][^)]*\d{4}/.test(f.slice(0, 40)));
  const pts = todas.map((f, i) => {
    const n = norm(f);
    return { f, i, p: termos.reduce((a, t) => a + Math.min(3, contar(n, t)) * 3, 0) + (/\b(e|sao|significa|consiste|define|refere|chamad[oa]) /.test(n) ? 1 : 0) + (i < 3 ? 2 : 0) - (/\d{4}|\bet al\b|\(.*\)/.test(f) ? 1 : 0) };
  });
  return pts.sort((a, b) => b.p - a.p || a.i - b.i).slice(0, max).sort((a, b) => a.i - b.i).map((x) => x.f);
}
export function escolherDoLivro(secoes, consulta, { de, ate, vagas = 8 } = {}) {
  const d = Number(de) || 0;
  const a = Number(ate) || 0;
  const faixa = secoes.filter((s) => (!d || (s.pg2 ?? s.n) >= d) && (!a || (s.pg1 ?? s.n) <= a));
  const termos = termosDe(consulta);
  const abertura = /introdu|conceit|defini|hist[oó]ri|origem|panorama|visao|o que/.test(norm(consulta));
  const pontuar = (s) => {
    const titulo = norm(`${s.linhas[0] || ""} ${s.capitulo || ""}`);
    const texto = norm(s.linhas.slice(1).join(" "));
    if (texto.length < 500) return 0;
    const base = termos.reduce((acc, t) => acc + (titulo.includes(t) ? 6 : 0) + Math.min(14, Math.round((contar(texto, t) / texto.length) * 3000)), 0);
    return base + (base > 0 && abertura && ABERTURA.test(norm(s.linhas[0] || "")) ? 6 : 0);
  };
  const alvo = Math.max(3, vagas);
  let aviso = "";
  let lista;
  if (d || a) {
    lista = faixa.length > alvo ? faixa.map((s) => ({ s, p: pontuar(s) })).sort((x, y) => y.p - x.p || x.s.n - y.s.n).slice(0, alvo).map((x) => x.s) : faixa;
  } else if (termos.length) {
    const pont = faixa.map((s) => ({ s, p: pontuar(s) })).filter((x) => x.p > 0).sort((x, y) => y.p - x.p).slice(0, alvo);
    if (pont.length) lista = pont.map((x) => x.s);
    else { lista = faixa.slice(0, alvo); aviso = "Não achei no livro trechos que citem o assunto, então usei o começo dele. Informe de qual página até qual página o assunto está para um resultado melhor."; }
  } else lista = faixa.slice(0, alvo);
  lista = [...lista].sort((x, y) => x.n - y.n);
  const reduzidas = lista.map((s) => {
    const fr = frasesChave(s.linhas.slice(1).join(" "), termos);
    return { ...s, livro: true, linhas: [s.linhas[0] || "", ...(fr.length ? fr : [s.linhas.slice(1).join(" ").slice(0, 200)])].filter(Boolean) };
  });
  const paginas = reduzidas.length ? `p. ${Math.min(...reduzidas.map((s) => s.pg1 ?? s.n))}–${Math.max(...reduzidas.map((s) => s.pg2 ?? s.n))}` : "";
  return { secoes: reduzidas, aviso, paginas };
}

// ---------- montagem ----------
function esqueleto(tema) {
  const t = limpa(tema);
  return {
    titulo: t,
    pontos: [
      `Complete aqui: o que é ${t}`,
      "Complete aqui: como funciona",
      "Complete aqui: um exemplo do dia a dia",
    ],
    completar: true,
    pergunta: `Explique com suas palavras: ${t}.`,
  };
}

function conteudoDoBanco(assunto) {
  const n = norm(assunto);
  const ia = DECKS.ia.chaves.test(n);
  const rob = DECKS.robotica.chaves.test(n);
  if (ia && rob) {
    return ["rob-o-que-e", "ia-o-que-e", "rob-partes", "rob-sensores", "ia-aprendizado", "ia-visao", "ia-rob", "rob-programacao", "ia-etica"].map(itemPorId);
  }
  const alvo = melhorItem(assunto);
  const geral = alvo && (alvo.id === "ia-o-que-e" || alvo.id === "rob-o-que-e") && n.trim().split(/\s+/).length <= 4;
  if (alvo && !geral) return [alvo, ...(RELACIONADOS[alvo.id] || []).map(itemPorId)];
  if (ia) return DECKS.ia.itens;
  if (rob) return DECKS.robotica.itens;
  return [];
}

export const temNoBanco = (assunto) => conteudoDoBanco(assunto).length > 0;
export const topicoNoBanco = (t) => !!melhorItem(t);

export function montarSlides({ assunto, disciplina, professor, turma, topicos, secoes, total }) {
  const N = limitarTotal(total);
  const vagas = N - FIXOS;
  const avisos = [];
  const itens = []; // { titulo, pontos, destaque?, pergunta?, completar? }

  const lista = String(topicos || "").split("\n").map(limpa).filter(Boolean);
  const comTexto = (secoes || []).flatMap((s) => topicosDeSecao(s));

  if (comTexto.length) itens.push(...comTexto);
  for (const t of lista) {
    const it = melhorItem(t);
    if (it && !itens.some((x) => x.titulo === it.titulo)) itens.push({ ...it, titulo: it.titulo });
    else if (!it) itens.push(esqueleto(t));
  }
  if (!itens.length) {
    const banco = conteudoDoBanco(assunto);
    if (banco.length) itens.push(...banco);
    else {
      for (const t of ["O que é", "Como funciona", "Onde aparece no dia a dia", "Importância"]) {
        itens.push(esqueleto(t === "O que é" ? limpa(assunto) : `${limpa(assunto)}: ${t.toLowerCase()}`));
      }
      itens[0].titulo = `O que é ${limpa(assunto)}?`;
      avisos.push("Não tenho conteúdo pronto sobre este assunto. Montei a estrutura e marquei o que falta completar. Para um resultado melhor, cole o texto da aula ou envie um PDF ou PPTX.");
    }
  }

  const usados = itens.slice(0, vagas);
  if (itens.length > usados.length) {
    avisos.push(`O conteúdo tinha ${itens.length} tópicos e você pediu ${N} slides, que comportam ${usados.length}. Aumente o número de slides para incluir os demais.`);
  }

  // Quando sobram vagas, completo com slides de ideia-chave, depois dividindo tópicos longos e, por fim, com slides em branco para você preencher.
  let sobra = vagas - usados.length;
  const extra = usados.map(() => ({ destaque: false, dividir: false }));
  usados.forEach((u, i) => { if (sobra > 0 && u.destaque) { extra[i].destaque = true; sobra -= 1; } });
  usados.forEach((u, i) => { if (sobra > 0 && !u.completar && u.pontos.length >= 4) { extra[i].dividir = true; sobra -= 1; } });
  const brancos = sobra;

  const slides = [];
  slides.push(novo({ tipo: "capa", titulo: limpa(assunto), pontos: [], subtitulo: [limpa(disciplina), limpa(professor), turma ? `Turma ${limpa(turma)}` : ""].filter(Boolean).join("  ·  "), rotulo: limpa(disciplina) }));
  slides.push(novo({ tipo: "agenda", titulo: "O que vamos ver hoje", pontos: usados.map((u) => u.titulo.replace(/\?$/, "")).slice(0, 8) }));
  usados.forEach((u, i) => {
    const pts = u.pontos.slice(0, 6);
    if (extra[i].dividir) {
      const m = Math.ceil(pts.length / 2);
      slides.push(novo({ tipo: "conteudo", titulo: u.titulo, pontos: pts.slice(0, m), imagem: null, arte: ARTES[u.id], fonte: u.fonte }));
      slides.push(novo({ tipo: "conteudo", titulo: `${u.titulo.replace(/\?$/, "")} (continuação)`, pontos: pts.slice(m), imagem: null }));
    } else {
      slides.push(novo({ tipo: "conteudo", titulo: u.titulo, pontos: pts, completar: !!u.completar, imagem: null, arte: ARTES[u.id], fonte: u.fonte }));
    }
    if (extra[i].destaque) slides.push(novo({ tipo: "destaque", titulo: "Ideia-chave", pontos: [u.destaque] }));
  });
  for (let k = 0; k < brancos; k += 1) {
    slides.push(novo({ tipo: "conteudo", titulo: `Tópico ${k + 1} a completar`, pontos: ["Complete aqui: escreva o primeiro ponto"], completar: true, imagem: null }));
  }
  if (brancos > 0) {
    avisos.push(`Só tenho conteúdo para ${vagas - brancos} slides de matéria. Deixei ${brancos} slide(s) em branco para você preencher; para preenchê-los sozinho, cole mais texto da aula ou acrescente tópicos.`);
  }
  const perguntas = usados.map((u) => u.pergunta || `Explique com suas palavras: ${u.titulo.replace(/\?$/, "")}.`).slice(0, 5);
  slides.push(novo({ tipo: "atividade", titulo: "Vamos praticar", pontos: perguntas }));
  slides.push(novo({ tipo: "resumo", titulo: "Para fixar", pontos: usados.slice(0, 6).map((u) => (u.titulo.replace(/\?$/, "") + ": " + (u.pontos[0] || "").replace(/^Complete aqui: /, "")).slice(0, 140)) }));
  slides.push(novo({ tipo: "fim", titulo: "Dúvidas?", pontos: [], subtitulo: limpa(professor) }));
  if (!avisos.length && slides.some((x) => x.completar)) avisos.push("Alguns slides ficaram com “Complete aqui”, pois não tenho conteúdo pronto sobre esses tópicos. Escreva o texto deles na revisão.");
  return { slides, avisos };
}

export const nomeDoTipo = { capa: "Capa", agenda: "Agenda", conteudo: "Conteúdo", destaque: "Ideia-chave", atividade: "Atividade", resumo: "Resumo", fim: "Encerramento" };

export function novoSlide(tipo = "conteudo") {
  return novo({ tipo, titulo: "Novo slide", pontos: ["Escreva aqui o primeiro ponto"], imagem: null });
}
