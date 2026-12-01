// Gera a prova em um documento do Word (.docx): texto justificado, entrelinha 1,1 e questões em duas colunas, como no modelo da unidade.
// Prova adaptada (TDAH e baixa visão): mesmo layout e mesmas questões da prova comum, com uma imagem em cada questão (como no modelo).
import { FORMATO, tipoInfo, tituloDaProva, valorPorQuestao, rotuloPontos } from "./provas.js";
import { carregarLogo } from "./provaImagem.js";

const nomeArquivo = (tipo, cab, gabarito, adaptada) => {
  const base = `${tipoInfo(tipo).nome}-${cab.disciplina || "prova"}-${cab.turma || ""}${adaptada ? "-adaptada" : ""}${gabarito ? "-gabarito" : ""}`;
  return base.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
};

export const esc = (t) => String(t ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---------- arquivo .docx (pacote compactado, sem compressão) ----------
const TAB_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = (b) => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = TAB_CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const utf8 = (s) => new TextEncoder().encode(s);
const doBase64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export function empacotar(arquivos, mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
  const locais = [];
  const centrais = [];
  let pos = 0;
  const data = ((new Date().getFullYear() - 1980) << 9) | ((new Date().getMonth() + 1) << 5) | new Date().getDate();
  for (const a of arquivos) {
    const nome = utf8(a.nome);
    const dados = typeof a.dados === "string" ? utf8(a.dados) : a.dados;
    const crc = crc32(dados);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true);
    lh.setUint16(4, 20, true);
    lh.setUint16(6, 0x0800, true);
    lh.setUint16(10, 0, true);
    lh.setUint16(12, data, true);
    lh.setUint32(14, crc, true);
    lh.setUint32(18, dados.length, true);
    lh.setUint32(22, dados.length, true);
    lh.setUint16(26, nome.length, true);
    locais.push(new Uint8Array(lh.buffer), nome, dados);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true);
    ch.setUint16(4, 20, true);
    ch.setUint16(6, 20, true);
    ch.setUint16(8, 0x0800, true);
    ch.setUint16(14, data, true);
    ch.setUint32(16, crc, true);
    ch.setUint32(20, dados.length, true);
    ch.setUint32(24, dados.length, true);
    ch.setUint16(28, nome.length, true);
    ch.setUint32(42, pos, true);
    centrais.push(new Uint8Array(ch.buffer), nome);
    pos += 30 + nome.length + dados.length;
  }
  const tamCentral = centrais.reduce((s, b) => s + b.length, 0);
  const fim = new DataView(new ArrayBuffer(22));
  fim.setUint32(0, 0x06054b50, true);
  fim.setUint16(8, arquivos.length, true);
  fim.setUint16(10, arquivos.length, true);
  fim.setUint32(12, tamCentral, true);
  fim.setUint32(16, pos, true);
  return new Blob([...locais, ...centrais, new Uint8Array(fim.buffer)], { type: mime });
}

// ---------- peças do documento ----------
const FONTE = "Times New Roman";
const rpr = (o = {}) =>
  "<w:rPr>" +
  '<w:rFonts w:ascii="' + (o.fonte || FONTE) + '" w:hAnsi="' + (o.fonte || FONTE) + '" w:cs="' + (o.fonte || FONTE) + '" w:eastAsia="' + (o.fonte || FONTE) + '"/>' +
  (o.b ? "<w:b/><w:bCs/>" : "") +
  (o.i ? "<w:i/><w:iCs/>" : "") +
  '<w:sz w:val="' + (o.tam || 24) + '"/><w:szCs w:val="' + (o.tam || 24) + '"/>' +
  (o.fundo ? '<w:shd w:val="clear" w:color="auto" w:fill="' + o.fundo + '"/>' : "") +
  "</w:rPr>";
const textoRun = (t, o) => String(t ?? "").split("\n").map((l, k) => (k ? "<w:br/>" : "") + (l ? '<w:t xml:space="preserve">' + esc(l) + "</w:t>" : "")).join("");
const run = (t, o = {}) => "<w:r>" + rpr(o) + textoRun(t, o) + "</w:r>";

// Texto simples → trechos com **negrito** e *itálico*.
function rico(texto, o = {}) {
  const re = /\*\*(?=\S)([\s\S]+?)(?<=\S)\*\*|\*(?=\S)([\s\S]+?)(?<=\S)\*/g;
  const t = String(texto ?? "");
  let ult = 0;
  let saida = "";
  for (const m of t.matchAll(re)) {
    if (m.index > ult) saida += run(t.slice(ult, m.index), o);
    saida += m[1] !== undefined ? run(m[1], { ...o, b: true }) : run(m[2], { ...o, i: true });
    ult = m.index + m[0].length;
  }
  return saida + (ult < t.length ? run(t.slice(ult), o) : "");
}

const par = (runs, o = {}) =>
  "<w:p><w:pPr>" +
  (o.junto ? "<w:keepNext/>" : "") +
  (o.sem ? "<w:keepLines/>" : "") +
  (o.tabs || "") +
  '<w:spacing w:before="' + (o.antes ?? 0) + '" w:after="' + (o.depois ?? 72) + '" w:line="' + (o.linha ?? 264) + '" w:lineRule="' + (o.regra || "auto") + '"/>' +
  (o.ind || "") +
  '<w:jc w:val="' + (o.jc || "both") + '"/>' +
  (o.secao || "") +
  "</w:pPr>" + runs + "</w:p>";

const PAGINA = '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="851" w:right="991" w:bottom="851" w:left="993" w:header="0" w:footer="0" w:gutter="0"/>';
const secaoUnica = (continua) => "<w:sectPr>" + (continua ? '<w:type w:val="continuous"/>' : "") + PAGINA + '<w:cols w:space="720"/></w:sectPr>';
const secaoDuas = '<w:sectPr><w:type w:val="continuous"/>' + PAGINA + '<w:cols w:num="2" w:sep="1" w:space="720" w:equalWidth="0"><w:col w:w="4544" w:space="704"/><w:col w:w="4673"/></w:cols></w:sectPr>';

const BORDA = (lados) => lados.map((l) => "<w:" + l + ' w:val="single" w:sz="12" w:space="0" w:color="000000"/>').join("");
const tabela = (largura, larguras, celulas, lados) =>
  '<w:tbl><w:tblPr><w:tblW w:w="' + largura + '" w:type="dxa"/><w:tblBorders>' + BORDA(lados) + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
  "<w:tblGrid>" + larguras.map((w) => '<w:gridCol w:w="' + w + '"/>').join("") + "</w:tblGrid><w:tr>" +
  celulas.map((c, k) => '<w:tc><w:tcPr><w:tcW w:w="' + larguras[k] + '" w:type="dxa"/></w:tcPr>' + c + "</w:tc>").join("") +
  "</w:tr></w:tbl>";

// Como no modelo adaptado: a figura ocupa a largura da coluna (cerca de 8 cm), sem passar de ~6,5 cm de altura.
const IMAGEM_LARG = 298;
const IMAGEM_ALT = 245;
const larguraImagem = (w, h) => Math.round(Math.min(IMAGEM_LARG, (IMAGEM_ALT * w) / h));

export async function baixarWord({ tipo, cab, questoes, gabarito = false, adaptada = false, baixar = true }) {
  const logo = await carregarLogo();
  const [linha1, linha2] = tituloDaProva(tipo, cab);
  const valor = valorPorQuestao(cab.valor, questoes.length);
  const pontos = rotuloPontos(valor);

  const midias = []; // { nome, dados }
  const relacoes = [];
  let seq = 0;
  const imagem = (dataUrl, largPx, w, h, alt) => {
    seq += 1;
    const ext = /image\/png/.test(dataUrl) ? "png" : "jpg";
    const nome = "imagem" + seq + "." + ext;
    midias.push({ nome: "word/media/" + nome, dados: doBase64(dataUrl.split(",")[1]) });
    relacoes.push('<Relationship Id="rIdM' + seq + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/' + nome + '"/>');
    const cx = Math.round(largPx * 9525);
    const cy = Math.round((largPx * h * 9525) / w);
    return (
      "<w:r><w:drawing><wp:inline distT=\"0\" distB=\"0\" distL=\"0\" distR=\"0\"><wp:extent cx=\"" + cx + "\" cy=\"" + cy + "\"/>" +
      '<wp:docPr id="' + seq + '" name="Imagem ' + seq + '" descr="' + esc(alt).replace(/"/g, "&quot;") + '"/>' +
      '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      '<pic:nvPicPr><pic:cNvPr id="' + seq + '" name="' + nome + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdM' + seq + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'
    );
  };

  const rot = (i) => run(FORMATO.rotuloQuestao(i + 1) + " – " + (pontos ? pontos + " " : ""), { b: true });
  const ALT = (k) => run(FORMATO.rotuloAlternativa(k) + " ", { b: true });

  function questao(q, i) {
    if (gabarito) {
      if (q.tipo === "obj") return par(rot(i) + run("Resposta correta: ") + run(FORMATO.rotuloAlternativa(q.correta) + " ", { b: true }) + rico(q.alternativas[q.correta]), { antes: 160 });
      return (
        par(rot(i) + run("Resposta esperada:"), { antes: 160, junto: true }) +
        String(q.resposta || "—").split("\n").map((l) => par(rico(l), { ind: '<w:ind w:left="280"/>', depois: 0 })).join("")
      );
    }
    // Como no modelo: número, contexto e pergunta correm juntos; depois (na adaptada) a imagem; depois as alternativas.
    let h = par(rot(i) + rico(q.contexto) + (q.contexto ? run(" ") : "") + rico(q.enunciado), { antes: 240, depois: 240, junto: true });
    if (adaptada && q.imagem) {
      h += par(imagem(q.imagem.dataUrl, larguraImagem(q.imagem.w, q.imagem.h), q.imagem.w, q.imagem.h, "Imagem da questão " + (i + 1)), { jc: "center", antes: 0, depois: q.imagem.credito ? 20 : 240, junto: !!q.imagem.credito || true, linha: 240 });
      if (q.imagem.credito) h += par(run("Imagem: " + q.imagem.credito, { tam: 14, i: true }), { jc: "center", antes: 0, depois: 240, junto: true, linha: 240 });
    }
    if (q.tipo === "obj") {
      h += q.alternativas.map((a, k) => par(ALT(k) + rico(a), {})).join("");
    } else {
      const traco = '<w:tabs><w:tab w:val="right" w:leader="underscore" w:pos="4500"/></w:tabs>';
      h += Array.from({ length: q.linhas || 10 }, () => par("<w:r><w:tab/></w:r>", { tabs: traco, depois: 0, linha: 360, regra: "exact", jc: "left" })).join("");
    }
    return h;
  }

  // ---------- topo: brasão, dados, nota/assinatura, instruções, título ----------
  const sub = "____________________________________";
  const lin = (t, v) => run(t + " ", { b: true }) + run(v || "");
  const celula = (inner) => inner;
  const topoLogo = logo ? par(imagem(logo.dataUrl, 240, logo.w, logo.h, "SEDUC Maranhão e IEMA"), { jc: "left", depois: 120, linha: 240 }) : "";
  const L = { depois: 0, jc: "left" };
  const dados =
    par(lin("UNIDADE PLENA:", cab.unidade), L) +
    par(lin("CURSO:", cab.curso || sub), L) +
    par(lin("PROFESSOR (A):", cab.professor), L) +
    par(lin("ESTUDANTE:", sub), L) +
    par(lin("TURMA:", cab.turma) + run("      ") + lin("DATA:", cab.data || "____________________"), L) +
    par("", L) +
    par(run("INSTRUÇÕES", { b: true, fundo: "D9D9D9" }), L);
  const nota =
    tabela(2000, [2000], [par(run("NOTA:______", { b: true }), { ...L, depois: 240 }) + par(run("ASS:________", { b: true }), L)], ["top", "left", "bottom", "right"]) + par("", { ...L, linha: 240 });
  const instr = String(cab.instrucoes || "").split("\n").map((s) => s.trim()).filter(Boolean)
    .map((t) => par(run(t, { fonte: "Calibri", tam: 22 }), { depois: 0 })).join("") || par("");
  const cabecalho = gabarito
    ? ""
    : tabela(9922, [7500, 2422], [celula(dados), nota], ["top", "left", "bottom", "right"]) +
      par("", { depois: 0, linha: 120, regra: "exact" }) +
      tabela(9922, [9922], [instr], ["top", "left", "bottom", "right"]);
  const titulo = par(run(gabarito ? "GABARITO — " + linha1 : linha1, { b: true }) + "<w:r><w:br/></w:r>" + run(linha2, { b: true }), {
    jc: "center", antes: 280, depois: 120, secao: gabarito ? "" : secaoUnica(false),
  });

  const corpo = questoes.map(questao).join("");
  const finalSecao = gabarito ? secaoUnica(false) : secaoDuas;
  const documento =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>' +
    topoLogo + cabecalho + titulo + corpo + finalSecao + "</w:body></w:document>";

  const estilos =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="pt-BR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>';
  const tipos =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
  const raiz =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
  const relDoc =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdE" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' + relacoes.join("") + "</Relationships>";

  const blob = empacotar([
    { nome: "[Content_Types].xml", dados: tipos },
    { nome: "_rels/.rels", dados: raiz },
    { nome: "word/document.xml", dados: documento },
    { nome: "word/styles.xml", dados: estilos },
    { nome: "word/_rels/document.xml.rels", dados: relDoc },
    ...midias,
  ]);
  const url = URL.createObjectURL(blob);
  const nome = nomeArquivo(tipo, cab, gabarito, adaptada) + ".docx";
  if (!baixar) return { url, nome };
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
  return { url, nome };
}
