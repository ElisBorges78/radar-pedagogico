// Leitura local de apresentações (.pptx) e PDFs de conteúdo: tudo no navegador.
// Cada arquivo vira uma lista de "assuntos" (um por slide ou página), com o texto de cada um.

const dec = new TextDecoder("utf-8");

async function inflar(bytes) {
  const fluxo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(fluxo).arrayBuffer());
}

// Abre o .pptx (um arquivo zip) e devolve só as entradas pedidas.
async function lerZip(buf, quer) {
  const dv = new DataView(buf);
  const u8 = new Uint8Array(buf);
  let fim = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) {
      fim = i;
      break;
    }
  }
  if (fim < 0) throw new Error("zip");
  const total = dv.getUint16(fim + 10, true);
  let p = dv.getUint32(fim + 16, true);
  const saida = new Map();
  for (let n = 0; n < total; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const metodo = dv.getUint16(p + 10, true);
    const tamComp = dv.getUint32(p + 20, true);
    const tamNome = dv.getUint16(p + 28, true);
    const tamExtra = dv.getUint16(p + 30, true);
    const tamCom = dv.getUint16(p + 32, true);
    const pos = dv.getUint32(p + 42, true);
    const nome = dec.decode(u8.subarray(p + 46, p + 46 + tamNome));
    p += 46 + tamNome + tamExtra + tamCom;
    if (!quer(nome)) continue;
    const tamNomeLocal = dv.getUint16(pos + 26, true);
    const tamExtraLocal = dv.getUint16(pos + 28, true);
    const ini = pos + 30 + tamNomeLocal + tamExtraLocal;
    const dados = u8.subarray(ini, ini + tamComp);
    saida.set(nome, metodo === 0 ? dados : metodo === 8 ? await inflar(dados) : null);
  }
  return saida;
}

const entidades = (t) =>
  t.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&apos;/g, "'").replace(/&amp;/g, "&");

function paragrafosDoXml(xml) {
  const res = [];
  for (const p of xml.match(/<a:p[ >][\s\S]*?<\/a:p>/g) || []) {
    const partes = [];
    for (const m of p.matchAll(/<a:t(?: [^>]*)?>([\s\S]*?)<\/a:t>|<a:br\s*\/>/g)) partes.push(m[1] === undefined ? " " : entidades(m[1]));
    const t = partes.join("").replace(/\s+/g, " ").trim();
    if (t) res.push(t);
  }
  return res;
}

const MIMES = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp" };

// Figuras de um slide: só imagens colocadas de verdade no slide (não o fundo do modelo, nem imagens que
// cobrem o slide inteiro, nem as recoloridas), com o recorte que o PowerPoint aplicou.
function imagensDoSlide(mapa, n, tamanho) {
  const rels = mapa.get(`ppt/slides/_rels/slide${n}.xml.rels`);
  const xmlBytes = mapa.get(`ppt/slides/slide${n}.xml`);
  if (!rels || !xmlBytes) return [];
  const alvos = new Map();
  for (const m of dec.decode(rels).matchAll(/<Relationship\b[^>]*>/g)) {
    const id = m[0].match(/\bId="([^"]+)"/)?.[1];
    const alvo = m[0].match(/\bTarget="([^"]*media\/([^"/]+))"/)?.[2];
    if (id && alvo) alvos.set(id, alvo);
  }
  const vistos = new Set();
  const res = [];
  for (const pic of dec.decode(xmlBytes).matchAll(/<p:pic>[\s\S]*?<\/p:pic>/g)) {
    const x = pic[0];
    const nomeArq = alvos.get(x.match(/r:embed="([^"]+)"/)?.[1]);
    if (!nomeArq) continue;
    if (/<a:(duotone|biLevel|grayscl|clrChange)\b/.test(x)) continue;
    const ext = x.match(/<a:ext cx="(\d+)" cy="(\d+)"/);
    if (ext && tamanho && (Number(ext[1]) * Number(ext[2])) / (tamanho.cx * tamanho.cy) > 0.8) continue;
    const caminho = `ppt/media/${nomeArq}`;
    const bytes = mapa.get(caminho);
    const tipo = nomeArq.split(".").pop().toLowerCase();
    if (!bytes || !MIMES[tipo] || bytes.length < 6000 || vistos.has(caminho)) continue;
    vistos.add(caminho);
    const rect = x.match(/<a:srcRect([^>]*)\/?>/)?.[1] || "";
    const pc = (k) => Math.min(0.9, Math.max(0, Number(rect.match(new RegExp(k + '="(-?\\d+)"'))?.[1] || 0) / 100000));
    const corte = { l: pc("l"), t: pc("t"), r: pc("r"), b: pc("b") };
    const blob = new Blob([bytes], { type: MIMES[tipo] });
    res.push({ nome: `Slide ${n}`, blob, corte, url: URL.createObjectURL(blob) });
  }
  return res;
}

export async function lerPptx(arquivo) {
  const buf = await arquivo.arrayBuffer();
  let mapa;
  try {
    mapa = await lerZip(buf, (n) => /^ppt\/slides\/slide\d+\.xml$/.test(n) || /^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(n) || /^ppt\/slides\/_rels\/slide\d+\.xml\.rels$/.test(n) || n === "ppt/presentation.xml" || /^ppt\/media\/[^/]+\.(png|jpe?g|gif|webp)$/i.test(n));
  } catch {
    throw new Error("Não foi possível abrir esta apresentação. Confira se é um arquivo .pptx (e não .ppt antigo).");
  }
  const pres = mapa.get("ppt/presentation.xml");
  const sz = pres && dec.decode(pres).match(/<p:sldSz cx="(\d+)" cy="(\d+)"/);
  const tamanho = sz ? { cx: Number(sz[1]), cy: Number(sz[2]) } : { cx: 12192000, cy: 6858000 };
  const num = (n) => Number(n.match(/(\d+)\.xml$/)[1]);
  const slides = [...mapa.keys()].filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => num(a) - num(b));
  if (!slides.length) throw new Error("Não encontrei slides neste arquivo. Se for um .ppt antigo, salve como .pptx e envie de novo.");
  const secoes = [];
  for (const nome of slides) {
    const bytes = mapa.get(nome);
    if (!bytes) continue;
    const linhas = paragrafosDoXml(dec.decode(bytes));
    const notaBytes = mapa.get(`ppt/notesSlides/notesSlide${num(nome)}.xml`);
    const notas = notaBytes ? paragrafosDoXml(dec.decode(notaBytes)).filter((l) => !/^\d+$/.test(l)) : [];
    const imagens = imagensDoSlide(mapa, num(nome), tamanho);
    if (linhas.length || notas.length) secoes.push({ n: num(nome), rotulo: "Slide", linhas, notas, imagens });
  }
  return { arquivo: arquivo.name, secoes };
}

export async function lerPdfConteudo(arquivo) {
  const [pdfjs] = await Promise.all([import("pdfjs-dist/legacy/build/pdf.mjs"), import("pdfjs-dist/legacy/build/pdf.worker.min.mjs")]);
  const buf = await arquivo.arrayBuffer();
  const tarefa = pdfjs.getDocument({ data: new Uint8Array(buf) });
  let doc;
  try {
    doc = await tarefa.promise;
  } catch {
    throw new Error("Não foi possível abrir este PDF. Verifique se não está protegido por senha ou corrompido.");
  }
  const secoes = [];
  const paginas = [];
  let chars = 0;
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const tc = await page.getTextContent();
    const alt = page.view?.[3] || 800;
    page.cleanup();
    const itens = tc.items.filter((i) => i.str && i.str.trim()).map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5], tam: Math.hypot(i.transform[2], i.transform[3]) || i.height || 0 }));
    itens.sort((a, b) => b.y - a.y || a.x - b.x);
    const linhas = [];
    for (const it of itens) {
      const ult = linhas[linhas.length - 1];
      if (ult && Math.abs(ult.y - it.y) <= 3) { ult.t += " " + it.s.trim(); ult.tam = Math.max(ult.tam, it.tam); ult.n += it.s.length; }
      else linhas.push({ y: it.y, t: it.s.trim(), tam: it.tam, n: it.s.length });
    }
    const limpas = linhas.map((x) => ({ ...x, t: x.t.replace(/\s+/g, " ").trim(), alt })).filter((x) => x.t);
    chars += limpas.reduce((a, x) => a + x.t.length, 0);
    paginas.push({ n, linhas: limpas });
    if (n % 3 === 0) await new Promise((r) => setTimeout(r, 0));
  }
  try {
    await tarefa.destroy();
  } catch {
    /* leitura concluída */
  }
  if (chars < 40) throw new Error("Este PDF parece ser uma imagem digitalizada, sem texto para ler. Envie a versão em texto ou cole o assunto na caixa abaixo.");
  const ehLivro = chars / Math.max(1, paginas.length) > 1500 && paginas.length >= 8;
  if (!ehLivro) {
    for (const p of paginas) if (p.linhas.length) secoes.push({ n: p.n, rotulo: "Página", linhas: p.linhas.map((x) => x.t), notas: [] });
    return { arquivo: arquivo.name, secoes };
  }
  return { arquivo: arquivo.name, secoes: secoesDeLivro(paginas), livro: true, paginas: paginas.length };
}

// Livro: tira cabeçalhos, rodapés, notas e nomes de autores, junta as linhas em parágrafos e separa por títulos (letra maior, linha curta isolada ou capítulo).
const TITULO_CAIXA_ALTA = (t) => { const letras = t.replace(/[^A-Za-zÀ-ÿ]/g, ""); return letras.length >= 4 && letras === letras.toUpperCase(); };
const PARTICULAS = new Set(["de", "da", "do", "das", "dos", "e", "van", "von", "di"]);
const PARECE_NOME = (t) => {
  const p = t.split(/\s+/);
  return p.length >= 2 && p.length <= 7 && t.length < 55 && !/[0-9.:;,]/.test(t) && p.every((w) => PARTICULAS.has(w.toLowerCase()) || /^[A-ZÀ-Ý]/.test(w));
};
const bonito = (t) => t.toLowerCase().replace(/[a-zà-ÿ]/, (c) => c.toUpperCase());
const IGNORAR_TITULO = /^(sum[aá]rio|refer[eê]ncias?( bibliogr[aá]ficas?)?|[ií]ndice|agradecimentos|dados internacionais.*|copyright.*|ficha catalogr[aá]fica)$/i;

function secoesDeLivro(paginas) {
  const hist = new Map();
  for (const p of paginas) for (const x of p.linhas) { const k = Math.round(x.tam * 2) / 2; hist.set(k, (hist.get(k) || 0) + x.t.length); }
  const corpo = [...hist.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || 11;
  const repetidas = new Map();
  for (const p of paginas) for (const t of new Set(p.linhas.map((x) => x.t.replace(/\d+/g, "#")))) repetidas.set(t, (repetidas.get(t) || 0) + 1);

  const blocos = [];
  let atual = null;
  let capitulo = "";
  const abrir = (titulo, n, extra = {}) => { atual = { titulo, texto: "", p1: n, p2: n, capitulo, ...extra }; blocos.push(atual); };

  for (const p of paginas) {
    const ls = p.linhas.filter((x) => {
      const margem = x.y > x.alt * 0.92 || x.y < x.alt * 0.07;
      if (margem && x.t.length < 110) return false;
      if (/^[\divxlc.\s–-]{1,8}$/i.test(x.t)) return false;
      if (/\.{6,}/.test(x.t)) return false;
      if (x.t.length < 70 && paginas.length > 6 && repetidas.get(x.t.replace(/\d+/g, "#")) > paginas.length * 0.3) return false;
      return true;
    });
    const dif = [];
    for (let i = 1; i < ls.length; i++) { const g = ls[i - 1].y - ls[i].y; if (g > 4 && g < 60) dif.push(g); }
    dif.sort((a, b) => a - b);
    const med = dif.length ? dif[Math.floor(dif.length / 2)] : 14;

    for (let i = 0; i < ls.length; i++) {
      const x = ls[i];
      if (x.tam < corpo * 0.93 && x.tam < 14) continue; // afiliações, citações longas, notas e legendas
      // início de capítulo: "CAPÍTULO 3" em letra grande + título em caixa alta
      if (/^cap[ií]tulo\s+\d+\s*$/i.test(x.t) && x.tam >= corpo * 1.3) {
        let t = "";
        while (i + 1 < ls.length && TITULO_CAIXA_ALTA(ls[i + 1].t) && ls[i + 1].tam >= corpo * 0.93) { t += (t ? " " : "") + ls[i + 1].t; i++; }
        capitulo = t ? bonito(t) : "";
        abrir(`${x.t.replace(/\s+/g, " ")}${t ? ": " + bonito(t) : ""}`, p.n, { ehCapitulo: true });
        continue;
      }
      if (atual?.ehCapitulo && !atual.texto && PARECE_NOME(x.t)) continue; // nomes dos autores
      const prox = ls[i + 1];
      const gapProx = prox ? x.y - prox.y : 0;
      const gapAnt = i ? ls[i - 1].y - x.y : 0;
      const grande = x.tam >= corpo * 1.18 && x.t.length >= 3 && x.t.length <= 110 && !/[.;,]$/.test(x.t);
      const continua = !!prox && /^[a-zà-ÿ]/.test(prox.t);
      const isolada = !continua && x.t.length <= 80 && x.t.split(/\s+/).length <= 12 && !/[.,;:!?)]$/.test(x.t) && /^[A-ZÀ-Ý0-9]/.test(x.t) && (gapProx > med * 1.15 || gapAnt > med * 1.25) && (!i || gapAnt > med * 1.1 || gapProx > med * 1.15);
      if (grande || isolada) {
        if (atual && !atual.texto && !atual.ehCapitulo) atual.titulo = (atual.titulo + " " + x.t).trim();
        else abrir(TITULO_CAIXA_ALTA(x.t) ? bonito(x.t) : x.t, p.n);
      } else {
        if (!atual) abrir("", p.n);
        atual.texto = atual.texto.endsWith("-") ? atual.texto.slice(0, -1) + x.t : atual.texto ? atual.texto + " " + x.t : x.t;
      }
      atual.p2 = p.n;
    }
  }
  // Tudo antes do primeiro capítulo (créditos, prefácio, sumário) fica de fora; também as listas de referências.
  const primeiro = blocos.findIndex((b) => b.ehCapitulo);
  const corpoLivro = primeiro > 0 ? blocos.slice(primeiro) : blocos;
  const ehReferencia = (t) => ((t.match(/\b[A-ZÀ-Ý]{3,}, [A-ZÀ-Ý]\./g) || []).length >= 3) || /Dispon[ií]vel em|Acesso em/.test(t) && (t.match(/Acesso em/g) || []).length >= 2;
  const GENERICO = /^(resumo|abstract|introdu[cç][aã]o|conclus[aã]o|considera[cç][oõ]es finais|objetivos?|metodologia|desenvolvimento)$/i;
  const out = [];
  for (const b of corpoLivro) {
    if (b.texto.length < 150 || IGNORAR_TITULO.test(b.titulo.trim()) || ehReferencia(b.texto)) continue;
    let titulo = (b.titulo || "").replace(/^\d+(\.\d+)*\s+/, "").replace(/\s+\d+(\.\d+)+\s.*$/, "").trim();
    if (titulo.length > 70) titulo = titulo.slice(0, 70).replace(/\s+\S*$/, "") + "…";
    const curto = b.capitulo ? (b.capitulo.length > 48 ? b.capitulo.slice(0, 48).replace(/\s+\S*$/, "") + "…" : b.capitulo) : "";
    if (!titulo) titulo = curto || `Livro, p. ${b.p1}`;
    else if (GENERICO.test(titulo) && b.capitulo) titulo = `${titulo}: ${b.capitulo.length > 48 ? b.capitulo.slice(0, 48).replace(/\s+\S*$/, "") + "…" : b.capitulo}`;
    const pg = b.p1 === b.p2 ? `p. ${b.p1}` : `p. ${b.p1}–${b.p2}`;
    out.push({ n: out.length + 1, rotulo: "Trecho", paginas: pg, linhas: [titulo, b.texto].filter(Boolean), notas: [], pg1: b.p1, pg2: b.p2, capitulo: b.capitulo });
  }
  return out;
}

// Word (.docx): lê os parágrafos do corpo e das tabelas.
export async function lerDocx(arquivo) {
  const buf = await arquivo.arrayBuffer();
  let mapa;
  try {
    mapa = await lerZip(buf, (n) => n === "word/document.xml");
  } catch {
    throw new Error("Não foi possível abrir este arquivo do Word. Confira se é um .docx (e não .doc antigo).");
  }
  const xml = mapa.get("word/document.xml");
  if (!xml) throw new Error("Não encontrei texto neste arquivo do Word. Se for um .doc antigo, salve como .docx e envie de novo.");
  const linhas = [];
  for (const p of dec.decode(xml).match(/<w:p[ >][\s\S]*?<\/w:p>/g) || []) {
    const partes = [];
    for (const m of p.matchAll(/<w:t(?: [^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\s*\/>|<w:br\s*\/>/g)) partes.push(m[1] === undefined ? " " : entidades(m[1]));
    const t = partes.join("").replace(/\s+/g, " ").trim();
    if (t) linhas.push(t);
  }
  if (linhas.join(" ").length < 20) throw new Error("Este arquivo do Word não tem texto para ler.");
  return { arquivo: arquivo.name, secoes: [{ n: 1, rotulo: "Documento", linhas, notas: [] }] };
}

export async function lerTextoSimples(arquivo) {
  const texto = await arquivo.text();
  const linhas = texto.split(/\r?\n/).map((l) => l.replace(/[;\t]+/g, " ").trim()).filter(Boolean);
  if (linhas.join(" ").length < 20) throw new Error("Este arquivo não tem texto suficiente para ler.");
  return { arquivo: arquivo.name, secoes: [{ n: 1, rotulo: "Documento", linhas, notas: [] }] };
}

export async function lerConteudo(arquivo) {
  const nome = arquivo.name.toLowerCase();
  if (nome.endsWith(".pptx")) return lerPptx(arquivo);
  if (nome.endsWith(".pdf")) return lerPdfConteudo(arquivo);
  if (nome.endsWith(".docx")) return lerDocx(arquivo);
  if (/\.(txt|md|csv)$/.test(nome)) return lerTextoSimples(arquivo);
  if (nome.endsWith(".ppt")) throw new Error("Apresentações no formato antigo (.ppt) não abrem aqui. No PowerPoint, use Salvar como → .pptx e envie de novo.");
  if (nome.endsWith(".doc")) throw new Error("Arquivos .doc antigos não abrem aqui. No Word, use Salvar como → .docx e envie de novo.");
  throw new Error("Envie um arquivo .pptx, .docx, .pdf ou .txt.");
}

// Texto colado vira um assunto por bloco (separados por linha em branco).
export function secoesDeTexto(texto, nome = "Texto colado") {
  const blocos = String(texto || "").split(/\n\s*\n/).map((b) => b.split("\n").map((l) => l.trim()).filter(Boolean)).filter((b) => b.length);
  return { arquivo: nome, secoes: blocos.map((linhas, i) => ({ n: i + 1, rotulo: "Trecho", linhas, notas: [] })) };
}
