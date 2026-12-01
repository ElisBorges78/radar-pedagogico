// Gera a apresentação em PowerPoint (.pptx) a partir da lista de slides revisada na tela.
import { empacotar, esc } from "./provaExport.js";
import { estiloInfo, tamanhoLista, partirTermo, layoutConteudo, geometriaCartoes, decoracao } from "./slides.js";

const IN = 914400;
const e = (pol) => Math.round(pol * IN);
const LARG = 13.333;
const ALT = 7.5;
const FONTE = "Calibri";
const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/";

const preenche = (c, alpha) => `<a:solidFill><a:srgbClr val="${c}">${alpha != null ? `<a:alpha val="${alpha}"/>` : ""}</a:srgbClr></a:solidFill>`;
const doBase64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

// ---------- texto ----------
function para({ t, sz = 20, b = false, cor, algn = "l", marc, aft = 0, linha = 100, caps = false, termo = false }) {
  const pad = marc ? ` marL="${e(0.38)}" indent="-${e(0.38)}"` : ' marL="0" indent="0"';
  const bu = marc
    ? `<a:buClr><a:srgbClr val="${marc}"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="&#8226;"/>`
    : "<a:buNone/>";
  const rpr = (neg) => `<a:rPr lang="pt-BR" sz="${Math.round(sz * 100)}" b="${neg ? 1 : 0}"${caps ? ' cap="all"' : ""} dirty="0">${preenche(cor)}<a:latin typeface="${FONTE}"/><a:cs typeface="${FONTE}"/></a:rPr>`;
  const [tm, resto] = termo ? partirTermo(t) : [null, t];
  const runs = tm ? `<a:r>${rpr(true)}<a:t>${esc(tm)}: </a:t></a:r><a:r>${rpr(b)}<a:t>${esc(resto)}</a:t></a:r>` : `<a:r>${rpr(b)}<a:t>${esc(t)}</a:t></a:r>`;
  return (
    `<a:p><a:pPr${pad} algn="${algn}"><a:lnSpc><a:spcPct val="${linha * 1000}"/></a:lnSpc><a:spcBef><a:spcPts val="0"/></a:spcBef><a:spcAft><a:spcPts val="${Math.round(aft * 100)}"/></a:spcAft>${bu}</a:pPr>` +
    `${runs}</a:p>`
  );
}

const xfrm = (x, y, w, h) => `<a:xfrm><a:off x="${e(x)}" y="${e(y)}"/><a:ext cx="${e(w)}" cy="${e(h)}"/></a:xfrm>`;

class Folha {
  constructor() { this.n = 1; this.partes = []; }
  id() { this.n += 1; return this.n; }
  forma({ nome, x, y, w, h, geom = "rect", cor, alpha, linha, linhaW = 2.5, linhaAlpha, paras, anchor = "ctr", adj = "", inv = false }) {
    const id = this.id();
    const ln = linha ? `<a:ln w="${Math.round(linhaW * 12700)}">${preenche(linha, linhaAlpha)}</a:ln>` : "<a:ln><a:noFill/></a:ln>";
    const corpo = paras
      ? `<p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" rtlCol="0" anchor="${anchor}"/><a:lstStyle/>${paras}</p:txBody>`
      : "";
    this.partes.push(
      `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${esc(nome)}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${inv ? xfrm(x, y, w, h).replace("<a:xfrm>", '<a:xfrm flipV="1">') : xfrm(x, y, w, h)}<a:prstGeom prst="${geom}"><a:avLst>${adj}</a:avLst></a:prstGeom>${cor ? preenche(cor, alpha) : "<a:noFill/>"}${ln}</p:spPr>${corpo}</p:sp>`,
    );
  }
  texto({ nome, x, y, w, h, paras, anchor = "t", titulo = false }) {
    const id = this.id();
    const cNv = titulo ? '<p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr>' : '<p:cNvSpPr txBox="1"/>';
    const ph = titulo ? '<p:nvPr><p:ph type="title"/></p:nvPr>' : "<p:nvPr/>";
    this.partes.push(
      `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${esc(nome)}"/>${cNv}${ph}</p:nvSpPr><p:spPr>${xfrm(x, y, w, h)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr>` +
        `<p:txBody><a:bodyPr wrap="square" lIns="${e(0.05)}" tIns="${e(0.03)}" rIns="${e(0.05)}" bIns="${e(0.03)}" rtlCol="0" anchor="${anchor}"><a:normAutofit/></a:bodyPr><a:lstStyle/>${paras}</p:txBody></p:sp>`,
    );
  }
  imagem({ nome, alt, rId, x, y, w, h }) {
    const id = this.id();
    this.partes.push(
      `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${esc(nome)}" descr="${esc(alt)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(x, y, w, h)}<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 3500"/></a:avLst></a:prstGeom></p:spPr></p:pic>`,
    );
  }
  xml(fundo) {
    return (
      `${CAB}<p:sld ${NS}><p:cSld><p:bg><p:bgPr>${preenche(fundo)}<a:effectLst/></p:bgPr></p:bg><p:spTree>` +
      '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>' +
      this.partes.join("") +
      "</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr><p:transition spd=\"med\"><p:fade/></p:transition></p:sld>"
    );
  }
}

// ---------- slides ----------
function desenhar(s, idx, total, ctx, E) {
  const f = new Folha();
  const tit = String(s.titulo || "").trim();
  const pontos = (s.pontos || []).map((p) => String(p).trim()).filter(Boolean);
  const orn = !!E.ornamento;
  const ornamentos = (tipo) => decoracao(tipo, E).forEach((d, i) => f.forma({ nome: `Enfeite ${i + 1}`, x: d.x, y: d.y, w: d.w, h: d.h, geom: d.geom, inv: d.inv, cor: d.cor, adj: d.adj ? `<a:gd name="adj" fmla="val ${d.adj}"/>` : "" }));
  const rodape = (cor) => {
    if (orn) {
      f.texto({ nome: "Rodapé", x: 0.9, y: 7.1, w: 9, h: 0.4, paras: para({ t: ctx.assunto.toUpperCase(), sz: 12, cor: E.textoEscuro }), anchor: "ctr" });
      f.texto({ nome: "Número do slide", x: 11.4, y: 7.1, w: 1.5, h: 0.4, paras: para({ t: `${idx + 1} / ${total}`, sz: 12, cor: E.textoEscuro, algn: "r" }), anchor: "ctr" });
      return;
    }
    f.texto({ nome: "Rodapé", x: 0.9, y: 6.95, w: 8, h: 0.35, paras: para({ t: ctx.assunto, sz: 12, cor }), anchor: "ctr" });
    f.texto({ nome: "Número do slide", x: 11.4, y: 6.95, w: 1.5, h: 0.35, paras: para({ t: `${idx + 1} / ${total}`, sz: 12, cor, algn: "r" }), anchor: "ctr" });
  };
  const faixa = () => f.forma({ nome: "Faixa lateral", x: 0, y: 0, w: 0.35, h: ALT, cor: E.marca });
  const cabeca = () => {
    if (orn) {
      ornamentos(s.tipo);
      f.texto({ nome: "Título", x: 0.9, y: 0.5, w: 11.5, h: 1.0, titulo: true, anchor: "ctr", paras: para({ t: tit.toUpperCase(), sz: tit.length > 48 ? 28 : 36, b: true, cor: E.textoClaro, algn: "ctr" }) });
      return;
    }
    faixa();
    f.texto({ nome: "Título", x: 0.9, y: 0.45, w: 11.6, h: 1.0, titulo: true, anchor: "ctr", paras: para({ t: tit, sz: tit.length > 48 ? 30 : 38, b: true, cor: E.textoClaro }) });
    f.forma({ nome: "Traço", x: 0.95, y: 1.5, w: 0.9, h: 0.07, cor: E.marca });
  };

  if (s.tipo === "capa" && orn) {
    ornamentos("capa");
    if (s.rotulo) f.forma({ nome: "Rótulo", x: 0.9, y: 0.85, w: 5.6, h: 0.62, geom: "roundRect", cor: E.destaque, adj: '<a:gd name="adj" fmla="val 18000"/>', paras: para({ t: s.rotulo, sz: 20, b: true, cor: E.textoClaro, algn: "ctr", caps: true }) });
    const n = tit.length;
    f.texto({ nome: "Título", x: 0.9, y: 1.8, w: 11.5, h: 3.3, titulo: true, anchor: "ctr", paras: para({ t: tit.toUpperCase(), sz: n <= 24 ? 60 : n <= 40 ? 50 : n <= 64 ? 42 : 34, b: true, cor: E.textoEscuro, linha: 95 }) });
    if (s.subtitulo) f.forma({ nome: "Subtítulo", x: 0.9, y: 5.3, w: 11.5, h: 1.0, geom: "roundRect", cor: E.marca, adj: '<a:gd name="adj" fmla="val 12000"/>', paras: para({ t: s.subtitulo, sz: 22, b: true, cor: E.textoEscuro, algn: "ctr" }) });
    return f.xml(E.escuro);
  }

  if (s.tipo === "capa") {
    f.forma({ nome: "Círculo decorativo", x: 9.6, y: -1.6, w: 6.4, h: 6.4, geom: "ellipse", linha: E.destaque, linhaW: 3, linhaAlpha: 70000 });
    f.forma({ nome: "Círculo preenchido", x: 10.6, y: 4.1, w: 4.2, h: 4.2, geom: "ellipse", cor: E.destaque2, alpha: 22000 });
    if (s.rotulo) f.texto({ nome: "Disciplina", x: 0.9, y: 1.3, w: 8, h: 0.5, anchor: "ctr", paras: para({ t: s.rotulo, sz: 20, b: true, cor: E.destaque, caps: true }) });
    f.forma({ nome: "Traço", x: 0.95, y: 1.95, w: 1.1, h: 0.09, cor: E.destaque });
    const n = tit.length;
    f.texto({ nome: "Título", x: 0.9, y: 2.3, w: 8.4, h: 2.9, titulo: true, anchor: "t", paras: para({ t: tit, sz: n <= 24 ? 60 : n <= 40 ? 50 : n <= 64 ? 42 : 34, b: true, cor: E.textoEscuro, linha: 95 }) });
    if (s.subtitulo) f.texto({ nome: "Subtítulo", x: 0.9, y: 5.45, w: 8.4, h: 0.9, anchor: "t", paras: para({ t: s.subtitulo, sz: 22, cor: E.textoEscuro }) });
    return f.xml(E.escuro);
  }

  if (s.tipo === "fim") {
    if (orn) ornamentos("fim");
    else {
      f.forma({ nome: "Círculo decorativo", x: 9.6, y: -1.6, w: 6.4, h: 6.4, geom: "ellipse", linha: E.destaque, linhaW: 3, linhaAlpha: 70000 });
      f.forma({ nome: "Círculo preenchido", x: 10.6, y: 4.1, w: 4.2, h: 4.2, geom: "ellipse", cor: E.destaque2, alpha: 22000 });
    }
    f.forma({ nome: "Traço", x: 0.95, y: 2.2, w: 1.1, h: 0.09, cor: E.destaque });
    f.texto({ nome: "Título", x: 0.9, y: 2.5, w: 8.4, h: 1.7, titulo: true, anchor: "ctr", paras: para({ t: tit, sz: tit.length > 14 ? 54 : 80, b: true, cor: E.textoEscuro }) });
    f.texto({ nome: "Agradecimento", x: 0.9, y: 4.4, w: 8.4, h: 0.7, anchor: "t", paras: para({ t: "Obrigado pela atenção!", sz: 28, cor: E.destaque, b: true }) });
    const extra = [s.subtitulo, ...pontos].filter(Boolean);
    if (extra.length) f.texto({ nome: "Contato", x: 0.9, y: 5.2, w: 8.4, h: 1.3, anchor: "t", paras: extra.map((t) => para({ t, sz: 22, cor: E.textoEscuro, aft: 4 })).join("") });
    return f.xml(E.escuro);
  }

  if (s.tipo === "destaque") {
    if (orn) ornamentos("destaque");
    else f.forma({ nome: "Círculo decorativo", x: 10.2, y: 4.6, w: 5.2, h: 5.2, geom: "ellipse", linha: E.destaque, linhaW: 3, linhaAlpha: 60000 });
    f.texto({ nome: "Rótulo", x: 1.2, y: 1.2, w: 8, h: 0.5, anchor: "ctr", paras: para({ t: tit, sz: 20, b: true, cor: E.destaque, caps: true }) });
    f.forma({ nome: "Traço", x: 1.25, y: 1.8, w: 1.1, h: 0.09, cor: E.destaque });
    const frase = pontos.join(" ");
    f.texto({ nome: "Frase", x: 1.2, y: 2.3, w: 10.2, h: 3.8, anchor: "t", paras: para({ t: frase, sz: frase.length <= 70 ? 44 : frase.length <= 120 ? 38 : 32, b: true, cor: E.textoEscuro, linha: 105 }) });
    return f.xml(E.escuro);
  }

  if (s.tipo === "agenda") {
    cabeca();
    const lista = pontos.slice(0, 8);
    const duas = lista.length > 4;
    const colW = duas ? 5.8 : 11.6;
    lista.forEach((p, i) => {
      const col = duas ? (i < Math.ceil(lista.length / 2) ? 0 : 1) : 0;
      const lin = duas ? (col ? i - Math.ceil(lista.length / 2) : i) : i;
      const x = 0.95 + col * 6.1;
      const y = 2.0 + lin * 1.1;
      f.forma({ nome: `Número ${i + 1}`, x, y, w: 0.7, h: 0.7, geom: "ellipse", cor: E.marca, anchor: "ctr", paras: para({ t: String(i + 1), sz: 22, b: true, cor: "FFFFFF", algn: "ctr" }) });
      f.texto({ nome: `Tópico ${i + 1}`, x: x + 0.9, y, w: colW - 1.0, h: 0.7, anchor: "ctr", paras: para({ t: p, sz: p.length > 34 ? 20 : 24, cor: E.textoClaro }) });
    });
    rodape(E.suave);
    return f.xml(E.claro);
  }

  if (s.tipo === "atividade") {
    cabeca();
    const lista = pontos.slice(0, 5);
    lista.forEach((p, i) => {
      const y = 1.85 + i * 1.02;
      f.forma({ nome: `Cartão ${i + 1}`, x: 0.95, y, w: 11.6, h: 0.88, geom: "roundRect", cor: E.cartao, linha: E.linha, linhaW: 1, adj: '<a:gd name="adj" fmla="val 12000"/>' });
      f.forma({ nome: `Número ${i + 1}`, x: 1.15, y: y + 0.14, w: 0.6, h: 0.6, geom: "ellipse", cor: E.marca, anchor: "ctr", paras: para({ t: String(i + 1), sz: 20, b: true, cor: "FFFFFF", algn: "ctr" }) });
      f.texto({ nome: `Pergunta ${i + 1}`, x: 1.95, y: y + 0.04, w: 10.4, h: 0.8, anchor: "ctr", paras: para({ t: p, sz: p.length > 95 ? 18 : p.length > 70 ? 20 : 22, cor: E.textoClaro }) });
    });
    rodape(E.suave);
    return f.xml(E.claro);
  }

  if (s.tipo === "numeros") {
    cabeca();
    const lista = (s.numeros || []).slice(0, 4);
    const w = (11.6 - 0.3 * (lista.length - 1)) / Math.max(lista.length, 1);
    lista.forEach((n, i) => {
      const x = 0.95 + i * (w + 0.3);
      f.forma({ nome: `Cartão ${i + 1}`, x, y: 2.2, w, h: 3.7, geom: "roundRect", cor: i % 2 ? E.marca : E.escuro, adj: '<a:gd name="adj" fmla="val 6000"/>' });
      f.texto({ nome: `Número ${i + 1}`, x, y: 2.5, w, h: 1.6, anchor: "ctr", paras: para({ t: String(n.valor), sz: String(n.valor).length > 6 ? 40 : 54, b: true, cor: i % 2 ? "FFFFFF" : E.destaque, algn: "ctr" }) });
      f.texto({ nome: `Legenda ${i + 1}`, x: x + 0.2, y: 4.2, w: w - 0.4, h: 1.4, anchor: "t", paras: para({ t: String(n.rotulo), sz: 22, cor: "FFFFFF", algn: "ctr" }) });
    });
    rodape(E.suave);
    return f.xml(E.claro);
  }

  if (s.tipo === "tabela") {
    cabeca();
    const cols = s.colunas || [];
    const lin = (s.linhas || []).slice(0, 7);
    const alt = Math.min(0.62, 4.7 / (lin.length + 1));
    const cw = [2.3, 11.6 - 2.3];
    cols.forEach((t, k) => f.forma({ nome: `Coluna ${k + 1}`, x: 0.95 + (k ? cw[0] : 0), y: 1.85, w: cw[k], h: alt, cor: E.verde || E.marca, anchor: "ctr", paras: para({ t: String(t).toUpperCase(), sz: 18, b: true, cor: E.textoEscuro, algn: "ctr" }) }));
    lin.forEach((r, i) => {
      const y = 1.85 + alt * (i + 1);
      f.forma({ nome: `Data ${i + 1}`, x: 0.95, y, w: cw[0], h: alt, cor: E.marca, anchor: "ctr", paras: para({ t: String(r[0]), sz: 20, b: true, cor: "FFFFFF", algn: "ctr" }) });
      f.forma({ nome: `Fundo ${i + 1}`, x: 0.95 + cw[0], y, w: cw[1], h: alt, cor: i % 2 ? E.cartao : "F7DFA6" });
      f.texto({ nome: `Ação ${i + 1}`, x: 0.95 + cw[0] + 0.15, y, w: cw[1] - 0.3, h: alt, anchor: "ctr", paras: para({ t: String(r[1]), sz: String(r[1]).length > 90 ? 16 : 19, cor: E.textoClaro }) });
    });
    rodape(E.suave);
    return f.xml(E.claro);
  }

  if (s.tipo === "grafico") {
    cabeca();
    const im = ctx.imagens.get(s.id);
    if (im) f.imagem({ nome: `Gráfico do slide ${idx + 1}`, alt: s.alt || `Gráfico: ${tit}`, rId: im.rId, x: 0.95, y: 1.75, w: 11.6, h: 4.75 });
    if (s.legenda) f.texto({ nome: "Legenda do gráfico", x: 0.95, y: 6.5, w: 11.6, h: 0.4, anchor: "ctr", paras: para({ t: s.legenda, sz: 14, cor: E.suave }) });
    rodape(E.suave);
    return f.xml(E.claro);
  }

  // conteúdo e resumo
  cabeca();
  const temImg = !!s.imagem && !!ctx.imagens.get(s.id);
  const modo = s.tipo === "resumo" ? "lista" : layoutConteudo(pontos, temImg, idx);
  if (modo === "cartoes") {
    const g = geometriaCartoes(pontos);
    pontos.forEach((p, i) => {
      const c = g.itens[i];
      f.forma({ nome: `Cartão ${i + 1}`, x: c.x, y: c.y, w: c.w, h: c.h, geom: "roundRect", cor: E.cartao, linha: E.linha, linhaW: 1, adj: '<a:gd name="adj" fmla="val 6000"/>' });
      f.forma({ nome: `Número ${i + 1}`, x: c.selo.x, y: c.selo.y, w: 0.6, h: 0.6, geom: "ellipse", cor: E.marca, anchor: "ctr", paras: para({ t: String(i + 1), sz: 20, b: true, cor: "FFFFFF", algn: "ctr" }) });
      f.texto({ nome: `Ponto ${i + 1}`, x: c.texto.x, y: c.texto.y, w: c.texto.w, h: c.texto.h, anchor: c.texto.anchor, paras: para({ t: p, sz: g.sz, cor: E.textoClaro, termo: true, linha: 105 }) });
    });
    rodape(E.suave);
    return f.xml(E.claro);
  }
  const larg = temImg ? 6.7 : 11.6;
  const sz = tamanhoLista(pontos, larg, 4.9);
  f.texto({
    nome: "Pontos", x: 0.9, y: 1.85, w: larg, h: 4.9, anchor: "t",
    paras: pontos.map((p) => para({ t: p, sz, cor: E.textoClaro, marc: E.marca, aft: sz * 0.5, linha: 100, termo: true })).join(""),
  });
  if (temImg) {
    const im = ctx.imagens.get(s.id);
    const caixa = { x: 8.0, y: 1.85, w: 4.7, h: 4.7 };
    const r = Math.min(caixa.w / s.imagem.w, caixa.h / s.imagem.h);
    const w = s.imagem.w * r;
    const h = s.imagem.h * r;
    f.imagem({ nome: `Imagem do slide ${idx + 1}`, alt: s.alt || `Imagem sobre ${tit}`, rId: im.rId, x: caixa.x + (caixa.w - w) / 2, y: caixa.y + (caixa.h - h) / 2, w, h });
  }
  if (temImg && s.imagem.credito) {
    f.texto({ nome: "Crédito da imagem", x: 8.0, y: 6.62, w: 4.7, h: 0.3, anchor: "t", paras: para({ t: `Imagem: ${s.imagem.credito}`.slice(0, 90), sz: 9, cor: E.suave, algn: "r" }) });
  }
  rodape(E.suave);
  return f.xml(E.claro);
}

// ---------- peças fixas do arquivo ----------
const tema = (E, nome) =>
  `${CAB}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="${esc(nome)}"><a:themeElements>` +
  `<a:clrScheme name="${esc(nome)}"><a:dk1><a:srgbClr val="${E.textoClaro}"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="${E.escuro}"/></a:dk2><a:lt2><a:srgbClr val="${E.claro}"/></a:lt2>` +
  `<a:accent1><a:srgbClr val="${E.marca}"/></a:accent1><a:accent2><a:srgbClr val="${E.destaque}"/></a:accent2><a:accent3><a:srgbClr val="${E.destaque2}"/></a:accent3><a:accent4><a:srgbClr val="${E.suave}"/></a:accent4><a:accent5><a:srgbClr val="${E.linha}"/></a:accent5><a:accent6><a:srgbClr val="${E.textoEscuro}"/></a:accent6>` +
  `<a:hlink><a:srgbClr val="${E.marca}"/></a:hlink><a:folHlink><a:srgbClr val="${E.suave}"/></a:folHlink></a:clrScheme>` +
  `<a:fontScheme name="${FONTE}"><a:majorFont><a:latin typeface="${FONTE}"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="${FONTE}"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>` +
  '<a:fmtScheme name="Radar"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst>' +
  '<a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>' +
  '<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>' +
  '<a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme>' +
  "</a:themeElements></a:theme>";

const grupo = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
const tituloModelo = (comXfrm) =>
  `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Título"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:spPr>${comXfrm ? `${xfrm(0.9, 0.45, 11.6, 1.0)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>` : ""}</p:spPr>` +
  '<p:txBody><a:bodyPr><a:normAutofit/></a:bodyPr><a:lstStyle/><a:p><a:r><a:rPr lang="pt-BR"/><a:t>Clique para editar o título</a:t></a:r></a:p></p:txBody></p:sp>';

const mestre =
  `${CAB}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg2"/></p:bgRef></p:bg><p:spTree>${grupo}${tituloModelo(true)}</p:spTree></p:cSld>` +
  '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>' +
  `<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>` +
  '<p:txStyles><p:titleStyle><a:lvl1pPr algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:lnSpc><a:spcPct val="90000"/></a:lnSpc><a:spcBef><a:spcPct val="0"/></a:spcBef><a:buNone/><a:defRPr sz="3800" b="1" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mj-lt"/><a:ea typeface="+mj-ea"/><a:cs typeface="+mj-cs"/></a:defRPr></a:lvl1pPr></p:titleStyle>' +
  '<p:bodyStyle><a:lvl1pPr marL="0" indent="0" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:lnSpc><a:spcPct val="100000"/></a:lnSpc><a:spcBef><a:spcPts val="600"/></a:spcBef><a:buNone/><a:defRPr sz="2400" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl1pPr></p:bodyStyle>' +
  '<p:otherStyle><a:defPPr><a:defRPr lang="pt-BR"/></a:defPPr><a:lvl1pPr marL="0" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl1pPr></p:otherStyle></p:txStyles></p:sldMaster>';

const leiaute =
  `${CAB}<p:sldLayout ${NS} type="titleOnly" preserve="1"><p:cSld name="Somente título"><p:spTree>${grupo}${tituloModelo(false)}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;

const relsXml = (lista) =>
  `${CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  lista.map(([id, tipo, alvo]) => `<Relationship Id="${id}" Type="${tipo.startsWith("http") ? tipo : REL + tipo}" Target="${alvo}"/>`).join("") +
  "</Relationships>";

const nomeArquivo = (assunto) => "Slides-" + String(assunto || "aula").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60) + ".pptx";

export async function baixarPptx({ slides, assunto, estilo, professor, baixar = true }) {
  const E = estiloInfo(estilo);
  const imagens = new Map(); // id do slide → { rId, alvo }
  const midias = [];
  let nImg = 0;
  for (const s of slides) {
    if (s.imagem?.dataUrl && s.tipo !== "capa") {
      nImg += 1;
      const png = /^data:image\/png/.test(s.imagem.dataUrl);
      const nome = `image${nImg}.${png ? "png" : "jpg"}`;
      midias.push({ nome: `ppt/media/${nome}`, dados: doBase64(s.imagem.dataUrl.split(",")[1]) });
      imagens.set(s.id, { rId: "rId2", alvo: `../media/${nome}` });
    }
  }
  const ctx = { assunto: String(assunto || "").trim(), imagens };
  const total = slides.length;
  const arquivos = [];
  slides.forEach((s, i) => {
    const xml = desenhar(s, i, total, ctx, E);
    arquivos.push({ nome: `ppt/slides/slide${i + 1}.xml`, dados: xml });
    const rels = [["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"]];
    const im = imagens.get(s.id);
    if (im) rels.push([im.rId, "image", im.alvo]);
    arquivos.push({ nome: `ppt/slides/_rels/slide${i + 1}.xml.rels`, dados: relsXml(rels) });
  });

  const n = slides.length;
  const tipos =
    `${CAB}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/>` +
    '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>' +
    '<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>' +
    '<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>' +
    '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' +
    '<Override PartName="/ppt/presProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presProps+xml"/>' +
    '<Override PartName="/ppt/viewProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.viewProps+xml"/>' +
    '<Override PartName="/ppt/tableStyles.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.tableStyles+xml"/>' +
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
    '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
    slides.map((_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join("") +
    "</Types>";

  const presentacao =
    `${CAB}<p:presentation ${NS} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>` +
    `<p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join("")}</p:sldIdLst>` +
    '<p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>';

  const agora = new Date().toISOString().replace(/\.\d+Z$/, "Z");
  const core =
    `${CAB}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">` +
    `<dc:title>${esc(assunto)}</dc:title><dc:creator>${esc(professor || "Radar Pedagógico")}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${agora}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${agora}</dcterms:modified></cp:coreProperties>`;
  const app = `${CAB}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Microsoft Office PowerPoint</Application><Slides>${n}</Slides></Properties>`;

  const blob = empacotar(
    [
      { nome: "[Content_Types].xml", dados: tipos },
      { nome: "_rels/.rels", dados: relsXml([["rId1", "officeDocument", "ppt/presentation.xml"], ["rId2", "http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties", "docProps/core.xml"], ["rId3", "extended-properties", "docProps/app.xml"]]) },
      { nome: "docProps/core.xml", dados: core },
      { nome: "docProps/app.xml", dados: app },
      { nome: "ppt/presentation.xml", dados: presentacao },
      {
        nome: "ppt/_rels/presentation.xml.rels",
        dados: relsXml([
          ["rId1", "slideMaster", "slideMasters/slideMaster1.xml"],
          ...slides.map((_, i) => [`rId${i + 2}`, "slide", `slides/slide${i + 1}.xml`]),
          [`rId${n + 2}`, "presProps", "presProps.xml"],
          [`rId${n + 3}`, "viewProps", "viewProps.xml"],
          [`rId${n + 4}`, "theme", "theme/theme1.xml"],
          [`rId${n + 5}`, "tableStyles", "tableStyles.xml"],
        ]),
      },
      { nome: "ppt/presProps.xml", dados: `${CAB}<p:presentationPr ${NS}/>` },
      { nome: "ppt/viewProps.xml", dados: `${CAB}<p:viewPr ${NS}/>` },
      { nome: "ppt/tableStyles.xml", dados: `${CAB}<a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>` },
      { nome: "ppt/theme/theme1.xml", dados: tema(E, "Radar Pedagógico") },
      { nome: "ppt/slideMasters/slideMaster1.xml", dados: mestre },
      { nome: "ppt/slideMasters/_rels/slideMaster1.xml.rels", dados: relsXml([["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"], ["rId2", "theme", "../theme/theme1.xml"]]) },
      { nome: "ppt/slideLayouts/slideLayout1.xml", dados: leiaute },
      { nome: "ppt/slideLayouts/_rels/slideLayout1.xml.rels", dados: relsXml([["rId1", "slideMaster", "../slideMasters/slideMaster1.xml"]]) },
      ...arquivos,
      ...midias,
    ],
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  );
  const url = URL.createObjectURL(blob);
  const nome = nomeArquivo(assunto);
  if (!baixar) return { url, nome, blob };
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    /* o link manual resolve */
  }
  return { url, nome, blob };
}
