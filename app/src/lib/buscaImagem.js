// Busca de imagens na internet (Wikipédia e Wikimedia Commons, acervos livres e abertos) para provas e slides.
import { prepararImagem, avaliarImagem } from "./provaImagem.js";

const TIPOS_OK = /^image\/(jpeg|png|webp)$/;
const tira = (h) => String(h || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();
const nomeLimpo = (t) => String(t || "").replace(/^(File|Arquivo|Ficheiro):/i, "").replace(/\.[a-z0-9]{3,4}$/i, "").replace(/_/g, " ");

async function json(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("busca indisponível");
  return r.json();
}

async function daWikipedia(termo, lang) {
  const u = `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrnamespace=0&gsrlimit=8&gsrsearch=${encodeURIComponent(termo)}&prop=pageimages&piprop=thumbnail&pithumbsize=900&format=json&origin=*`;
  const j = await json(u);
  return Object.values(j.query?.pages || {})
    .filter((p) => p.thumbnail?.source && p.thumbnail.width >= 300 && !/\.(svg|gif|tif|tiff)(\?|$)/i.test(p.thumbnail.source))
    .sort((a, b) => (a.index || 99) - (b.index || 99))
    .map((p) => ({ nome: p.title, url: p.thumbnail.source, credito: `Wikipédia · ${p.title}` }));
}

async function doCommons(termo) {
  const u = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=14&gsrsearch=${encodeURIComponent(termo)}&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=900&format=json&origin=*`;
  const j = await json(u);
  return Object.values(j.query?.pages || {})
    .map((p) => ({ p, i: p.imageinfo?.[0] }))
    .filter(({ i }) => i && TIPOS_OK.test(i.mime) && i.width >= 400 && i.height >= 250 && i.width / i.height < 3 && i.height / i.width < 2.5)
    .sort((a, b) => (a.p.index || 99) - (b.p.index || 99))
    .map(({ p, i }) => {
      const m = i.extmetadata || {};
      const autor = tira(m.Artist?.value).slice(0, 40);
      const lic = tira(m.LicenseShortName?.value);
      return { nome: nomeLimpo(p.title), url: i.thumburl || i.url, credito: ["Wikimedia Commons", autor, lic].filter(Boolean).join(" · ") };
    });
}

// Resultados para um termo: primeiro as imagens principais dos artigos, depois arquivos do acervo, sem repetir.
export async function buscarImagens(termo, max = 12) {
  const t = String(termo || "").trim();
  if (t.length < 2) return [];
  const partes = await Promise.allSettled([daWikipedia(t, "pt"), doCommons(t), daWikipedia(t, "en")]);
  if (partes.every((p) => p.status === "rejected")) throw new Error("sem conexão");
  const [pt, com, en] = partes.map((p) => (p.status === "fulfilled" ? p.value : []));
  const vistos = new Set();
  const out = [];
  const ordem = [];
  for (let k = 0; k < 14; k += 1) ordem.push(pt[k], com[k], en[k]);
  for (const o of ordem) {
    if (!o) continue;
    const chave = o.url.split("?")[0].replace(/\/\d+px-/, "/");
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    out.push(o);
    if (out.length >= max) break;
  }
  return out;
}

export async function baixarImagem(o, max = 1000) {
  const r = await fetch(o.url);
  if (!r.ok) throw new Error("não foi possível baixar");
  const blob = await r.blob();
  const img = await prepararImagem(blob, max);
  return { ...img, credito: o.credito };
}

const GENERICOS = /^(importancia|exemplos?|resumo|conceito|definicao|introducao|curiosidades?|como funciona|onde aparece no dia a dia|aplicacoes|vantagens|desvantagens|conclusao)$/;
const sem = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// Termo de busca de um tópico: o título sem enfeites ("O que é…?", "(continuação)"); se for genérico, o assunto da aula.
export function consultasDoTopico(titulo, assunto) {
  let t = String(titulo || "").replace(/\(continuação\)/i, "").replace(/^complete aqui:?\s*/i, "");
  if (t.includes(":")) t = t.split(":")[0];
  t = t.replace(/[?!¿]/g, "").replace(/^(o que (é|são|foi)|como (funciona|surgiu)|por que|para que serve|quem (é|foi)|vamos falar (de|sobre)|introdução (a|ao|à))\s+/i, "").trim();
  const a = String(assunto || "").trim();
  if (/^t[óo]pico \d+ a completar$/i.test(t) || t.length < 3 || GENERICOS.test(sem(t))) return a ? [a] : [];
  return a && sem(a) !== sem(t) ? [t, `${t} ${a}`, a] : [t];
}

// Escolhe sozinha a melhor imagem para um tópico: testa as primeiras opções e fica com a mais nítida e variada.
export async function imagemAutomatica(consultas, usadas = new Set()) {
  for (const c of consultas) {
    let lista;
    try { lista = await buscarImagens(c, 10); } catch { return null; }
    const novas = lista.filter((o) => !usadas.has(o.url)).slice(0, 4);
    if (!novas.length) continue;
    const testadas = await Promise.all(novas.map(async (o) => {
      try {
        const blob = await (await fetch(o.url)).blob();
        return { o, blob, nota: await avaliarImagem(blob) };
      } catch { return { o, nota: 0 }; }
    }));
    const melhor = testadas.filter((x) => x.nota > 0.25).sort((a, b) => b.nota - a.nota)[0];
    if (melhor) {
      usadas.add(melhor.o.url);
      const img = await prepararImagem(melhor.blob, 1000);
      return { ...img, credito: melhor.o.credito };
    }
  }
  return null;
}

// ---------- Texto do assunto (Wikipédia) ----------
const SECOES_FORA = /^(ver tamb[eé]m|refer[eê]ncias?|liga[cç][oõ]es externas|notas?|bibliografia|galeria|leitura adicional|fontes?|links? externos?|outros projetos|ficheiros? multim[eé]dia)$/i;

// Busca o artigo da Wikipédia sobre o assunto e devolve seções no mesmo formato dos arquivos enviados ({ n, rotulo, linhas }).
export async function buscarTextoAssunto(termo, { maxSecoes = 14, soIntro = false } = {}) {
  const t = String(termo || "").trim();
  if (t.length < 2) return null;
  const u = `https://pt.wikipedia.org/w/api.php?action=query&generator=search&gsrnamespace=0&gsrlimit=1&gsrsearch=${encodeURIComponent(t)}&prop=extracts&explaintext=1&exlimit=1&exsectionformat=wiki&redirects=1&format=json&origin=*`;
  const j = await json(u);
  const pag = Object.values(j.query?.pages || {})[0];
  const txt = String(pag?.extract || "").trim();
  if (!pag || txt.length < 200 || /pode (referir-se|ser)\b.{0,40}:?$/im.test(txt.slice(0, 300))) return null;
  const partes = txt.split(/\n(?===+ [^=\n]+ =+\n)/);
  const secoes = [];
  partes.forEach((bloco, k) => {
    const linhas = bloco.split("\n").map((l) => l.trim()).filter(Boolean);
    let rotulo = k === 0 ? pag.title : "";
    if (k > 0) {
      const m = linhas[0].match(/^=+\s*(.+?)\s*=+$/);
      rotulo = m ? m[1] : "";
      linhas.shift();
    }
    if (!rotulo || SECOES_FORA.test(rotulo)) return;
    const corpo = linhas.filter((l) => !/^=+ .+ =+$/.test(l) && l.length > 40);
    if (!corpo.length) return;
    const pedaco = corpo.join(" ").split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ])/).slice(0, k === 0 ? 4 : 3).join(" ");
    secoes.push({ n: secoes.length + 1, rotulo: "Trecho", linhas: [rotulo === pag.title ? t.charAt(0).toUpperCase() + t.slice(1) : rotulo, pedaco], notas: [] });
  });
  const lista = (soIntro ? secoes.slice(0, 1) : secoes).slice(0, maxSecoes);
  return lista.length ? { arquivo: `Wikipédia: ${pag.title}`, titulo: pag.title, secoes: lista } : null;
}
