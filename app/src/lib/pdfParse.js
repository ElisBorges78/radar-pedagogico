// Leitura local dos PDFs (notas e frequência): tudo acontece no navegador,
// sem serviço externo — por isso não existe limite de leituras.
import { CODIGOS, componentesDaTurma, semAcento } from "./domain.js";


const PALAVRAS_CABECALHO = new Set(
  "ALUNO ALUNOS NOME ESTUDANTE ESTUDANTES MEDIA MEDIAS TURMA TOTAL TOTAIS PROFESSOR PROFESSORA BIMESTRE TRIMESTRE SEMESTRE DIARIO COMPONENTE CURRICULAR DISCIPLINA FALTAS FALTA NOTA NOTAS FREQUENCIA ESCOLA PAGINA SERIE ANO LETIVO MATRICULA SITUACAO RESULTADO AULAS CARGA HORARIA RELATORIO ASSINATURA DATA PERIODO ENSINO MEDIO FUNDAMENTAL ROBOTICA EDUCACIONAL INTELIGENCIA ARTIFICIAL LEGENDA OBSERVACOES".split(" "),
);

const NUM = /^(\d{1,3}(?:[.,]\d+)?%?|[-–—]|F|NA|N\/A|S\/N)$/i;

/* ---------- extração de texto em linhas ---------- */

async function extrairPagina(page) {
  const tc = await page.getTextContent();
  const itens = tc.items
    .filter((i) => i.str && i.str.trim() !== "")
    .map((i) => ({ s: i.str.trim(), x: i.transform[4], y: i.transform[5], w: i.width || 0 }));
  itens.sort((a, b) => b.y - a.y || a.x - b.x);
  return { itens, linhas: montarLinhas(itens) };
}

function montarLinhas(itens) {
  const linhas = [];
  for (const it of itens) {
    const ult = linhas[linhas.length - 1];
    if (ult && Math.abs(ult.y - it.y) <= 3) ult.itens.push(it);
    else linhas.push({ y: it.y, itens: [it] });
  }
  return linhas.map((l) => {
    l.itens.sort((a, b) => a.x - b.x);
    let txt = "";
    let fim = null;
    for (const it of l.itens) {
      if (fim !== null) txt += it.x - fim > 6 ? "   " : " ";
      txt += it.s.trim();
      fim = it.x + it.w;
    }
    return txt.replace(/[ \t]+/g, (m) => (m.length >= 3 ? "   " : " ")).trim();
  });
}

/* ---------- interpretação de uma linha de aluno ---------- */

function paraNumero(tok) {
  if (/^[-–—]$|^F$|^NA$|^N\/A$|^S\/N$/i.test(tok)) return null;
  const pct = tok.endsWith("%");
  const n = parseFloat(tok.replace("%", "").replace(",", "."));
  return Number.isFinite(n) ? { n, pct } : null;
}

export function lerLinhaAluno(linha) {
  const toks = linha.replace(/\s{2,}/g, " ").trim().split(" ").filter(Boolean);
  let i = 0;
  while (i < toks.length && /^\d{1,12}[.)\-]?$/.test(toks[i])) i++;
  const nomeToks = [];
  while (i < toks.length && /^[A-Za-zÀ-ÿ'´`.]+$/.test(toks[i]) && !NUM.test(toks[i])) {
    nomeToks.push(toks[i]);
    i++;
  }
  if (nomeToks.length < 2) return null;
  const resto = toks.slice(i);
  if (!resto.length) return null;
  const valores = [];
  for (const t of resto) {
    if (NUM.test(t)) valores.push(paraNumero(t));
    else if (/^[A-Za-zÀ-ÿ]{1,12}\.?$/.test(t)) continue; // situação: APR, REC...
    else if (/^\d{4,}$/.test(t)) continue; // matrícula depois do nome
    else return null;
  }
  if (!valores.some((v) => v)) return null;
  const nome = nomeToks.join(" ").replace(/\.+$/, "").trim();
  const chave = semAcento(nome).toUpperCase().replace(/[^A-Z ]/g, "");
  const palavras = chave.split(" ").filter(Boolean);
  if (palavras.length < 2 || chave.replace(/ /g, "").length < 5) return null;
  if (palavras.some((p) => PALAVRAS_CABECALHO.has(p)) && palavras.every((p) => PALAVRAS_CABECALHO.has(p) || p.length <= 2)) return null;
  if (palavras.filter((p) => PALAVRAS_CABECALHO.has(p)).length >= 2) return null;
  return { nome, valores };
}

/* ---------- metadados do cabeçalho ---------- */

const RE_PERIODO = /(\d)\s*[ºo°ª]?\s*(?:bimestre|bim\b\.?|trimestre|tri\b\.?|semestre|etapa|per[ií]odo|unidade)|(?:bimestre|trimestre|semestre|etapa|per[ií]odo|unidade)\s*[:\-]?\s*(\d)/gi;

function periodosNoTexto(txt) {
  const out = [];
  let m;
  RE_PERIODO.lastIndex = 0;
  while ((m = RE_PERIODO.exec(txt))) {
    const p = parseInt(m[1] || m[2], 10);
    if (p >= 1 && p <= 4) out.push(p);
  }
  return out;
}

function detectarTurma(linhas, extra = "") {
  const tudo = [...linhas, extra];
  for (const l of tudo) {
    if (/turma/i.test(l)) {
      for (const cod of CODIGOS) if (new RegExp(`(^|[^0-9])${cod}([^0-9]|$)`).test(l.replace(/turma/i, " "))) return cod;
    }
  }
  for (const l of tudo) {
    for (const cod of CODIGOS) if (new RegExp(`(^|[^0-9,.])${cod}([^0-9,.%]|$)`).test(l)) return cod;
  }
  return null;
}

function detectarComponente(linhas, extra = "") {
  const txt = [...linhas, extra].join("\n");
  const r = txt.search(/rob[óo]tica/i);
  const ia = txt.search(/intelig[êe]ncia\s+artificial|(^|[^A-Za-z])IA([^A-Za-z]|$)/i);
  if (r >= 0 && ia >= 0) return r < ia ? "robotica" : "ia";
  if (r >= 0) return "robotica";
  if (ia >= 0) return "ia";
  return null;
}

// Nome de componente que não é Robótica nem IA (usado na aba "Outros componentes").
export function detectarNomeComponente(linhas, nomeArq = "") {
  for (const l of linhas.slice(0, 40)) {
    const m = l.match(/(?:componente(?:\s+curricular)?|disciplina|curso)\s*[:\-–]\s*(.+)/i);
    if (m) {
      const nome = m[1].split(/\s{3,}/)[0].replace(/\s*[-–]\s*(turma|s[ée]rie|\d{3}).*$/i, "").replace(/\s+/g, " ").trim();
      if (nome.length >= 2 && nome.length <= 60) return nome;
    }
  }
  const partes = String(nomeArq).split(/\s+-\s+/).map((x) => x.trim()).filter(Boolean);
  const util = partes.filter((p) => !/^\d{3}$/.test(p) && !/relat[óo]rio|controle|frequ[êe]ncia|avalia[çc][ãa]o|notas?$|bimestre|anual/i.test(p));
  return util[0] && util[0].length <= 60 ? util[0] : "";
}

function detectarTipo(linhas, extra, linhasAluno) {
  const txt = semAcento([...linhas, extra].join(" ")).toLowerCase();
  const f = (txt.match(/frequenc|faltas?\b|presenc|ausenc|\bfreq\b/g) || []).length;
  const n = (txt.match(/\bnotas?\b|media|avaliac|conceito|resultado|pontos?\b/g) || []).length;
  if (f > n) return "frequencia";
  if (n > f) return "notas";
  const vals = linhasAluno.flatMap((l) => l.valores.filter(Boolean));
  if (vals.some((v) => v.pct) || vals.some((v) => v.n > 10)) return "frequencia";
  return "notas";
}

function detectarRotulos(linhas) {
  // Procura a linha de cabeçalho de colunas com palavras-chave de frequência.
  for (const l of linhas) {
    const t = semAcento(l).toLowerCase();
    if (!/faltas?|freq|aulas|presen/.test(t)) continue;
    const achados = [];
    const re = /aulas|faltas?|ausenc\w*|freq\w*|%|presen\w*/g;
    let m;
    while ((m = re.exec(t))) {
      const k = m[0];
      const tipo = k.startsWith("aula") ? "aulas" : k.startsWith("falta") || k.startsWith("ausenc") ? "faltas" : k.startsWith("presen") ? "presencas" : "freq";
      achados.push(tipo);
    }
    if (achados.length >= 2) return achados;
  }
  return [];
}


/* ---------- tabelas por colunas (relatórios do diário com 4 períodos) ---------- */

const RE_PER = /^([1-4])\s*[ºo°ª]?\s*PER[IÍ]ODO$/i;
const MINUSCULAS = new Set(["da", "de", "do", "das", "dos", "e", "di", "du"]);

export function nomeBonito(nome) {
  return nome
    .replace(/^\d{2,4}\s*[-–]\s*/, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .split(" ")
    .map((p, i) => (i > 0 && MINUSCULAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(" ");
}

function agruparLinhas(itens) {
  const linhas = [];
  for (const it of itens) {
    const ult = linhas[linhas.length - 1];
    if (ult && Math.abs(ult.y - it.y) <= 3) ult.itens.push(it);
    else linhas.push({ y: it.y, itens: [it] });
  }
  linhas.forEach((l) => l.itens.sort((a, b) => a.x - b.x));
  return linhas;
}

const ehNumero = (t) => /^\d{1,3}(?:[.,]\d+)?%?$/.test(t);

function lerNumero(t) {
  const n = parseFloat(t.replace("%", "").replace(",", "."));
  return Number.isFinite(n) ? { n, pct: t.endsWith("%") } : null;
}

// Descobre o cabeçalho da página: devolve as colunas úteis ou null.
function cabecalhoTabela(linhas) {
  const iPer = linhas.findIndex((l) => l.itens.filter((i) => RE_PER.test(i.s)).length >= 2);
  if (iPer < 0) return null;
  const periodos = linhas[iPer].itens.filter((i) => RE_PER.test(i.s)).map((i) => parseInt(i.s, 10));
  for (let k = iPer + 1; k < Math.min(linhas.length, iPer + 4); k++) {
    const its = linhas[k].itens;
    // Notas: AV1 AV2 AV3 MÉDIA por período
    const avs = its.filter((i) => /^AV\d$/i.test(i.s));
    if (avs.length >= 4) {
      const colunas = [];
      let periodo = -1;
      for (const i of its) {
        if (/^AV1$/i.test(i.s)) periodo++;
        if (periodo < 0 || periodo >= periodos.length) continue;
        if (/^AV\d$/i.test(i.s) || /^M[ÉE]DIA$/i.test(i.s)) colunas.push({ x: i.x, periodo: periodos[periodo], media: /^M[ÉE]DIA$/i.test(i.s) });
      }
      return { tipo: "notas", colunas, yFim: linhas[k].y };
    }
    // Frequência: T e % sob PRESENÇA / FALTA
    const tp = its.filter((i) => /^(T|%)$/.test(i.s));
    if (tp.length >= 8) {
      let grupos = [];
      for (let j = iPer; j < k; j++) grupos.push(...linhas[j].itens.filter((i) => /^(PRESEN[ÇC]A|FALTA)$/i.test(i.s)));
      grupos.sort((a, b) => a.x - b.x);
      let pres = -1;
      const gInfo = grupos.map((g) => {
        const ehPres = /^PRESEN/i.test(g.s);
        if (ehPres) pres++;
        return { x: g.x, pres: ehPres, periodo: periodos[pres] };
      });
      const colunas = [];
      for (const i of tp) {
        const g = [...gInfo].reverse().find((q) => q.x <= i.x + 4);
        if (g && g.periodo) colunas.push({ x: i.x, periodo: g.periodo, pres: g.pres, pct: i.s === "%" });
      }
      return { tipo: "frequencia", colunas, yFim: linhas[k].y };
    }
  }
  return null;
}

function lerTabelaPagina(itens) {
  const linhas = agruparLinhas(itens);
  const cab = cabecalhoTabela(linhas);
  if (!cab || cab.colunas.length < 4) return null;
  const xMin = Math.min(...cab.colunas.map((c) => c.x));
  const alunos = [];
  for (const l of linhas) {
    if (l.y >= cab.yFim - 1) continue;
    const nomeIt = l.itens.filter((i) => i.x < xMin - 20 && /[A-Za-zÀ-ÿ]/.test(i.s));
    const valIt = l.itens.filter((i) => i.x >= xMin - 20 && ehNumero(i.s));
    if (!nomeIt.length || !valIt.length) continue;
    const nome = nomeBonito(nomeIt.map((i) => i.s).join(" "));
    if (nome.split(" ").length < 2) continue;
    const porPeriodo = {};
    for (const v of valIt) {
      let melhor = null;
      let dist = 1e9;
      for (const c of cab.colunas) {
        const d = Math.abs(v.x - (c.x + 3));
        if (d < dist) { dist = d; melhor = c; }
      }
      if (!melhor || dist > 10) continue;
      const num = lerNumero(v.s);
      if (!num) continue;
      if (cab.tipo === "notas" && melhor.media) porPeriodo[melhor.periodo] = num;
      if (cab.tipo === "frequencia" && melhor.pres && melhor.pct) porPeriodo[melhor.periodo] = { n: Math.min(100, num.n), pct: true };
    }
    if (Object.keys(porPeriodo).length) alunos.push({ nome, porPeriodo });
  }
  return { tipo: cab.tipo, alunos };
}

function blocoDeTabelas(paginas, nomeArq) {
  const achadas = paginas.map((p) => ({ p, t: lerTabelaPagina(p.itens) })).filter((x) => x.t && x.t.alunos.length);
  if (!achadas.length) return null;
  const tipo = achadas[0].t.tipo;
  const mesmos = achadas.filter((x) => x.t.tipo === tipo);
  const cab = achadas[0].p.linhas.slice(0, 10);
  const turma = detectarTurma(cab) || detectarTurma([], nomeArq);
  const comp = detectarComponente(cab) || detectarComponente([], nomeArq);
  const porNome = new Map();
  for (const x of mesmos) for (const a of x.t.alunos) porNome.set(a.nome, { ...(porNome.get(a.nome) || {}), ...a.porPeriodo });
  const usados = [...new Set([...porNome.values()].flatMap((o) => Object.keys(o).map(Number)))].sort();
  const linhas = [...porNome.entries()].map(([nome, o]) => ({ nome, valores: usados.map((p) => o[p] || null) }));
  return {
    paginasUsadas: new Set(mesmos.map((x) => x.p.n)),
    bloco: { turma, comp, nomeComp: detectarNomeComponente(cab, nomeArq), tipo, periodo: null, colPeriodos: usados, rotulos: [], paginas: mesmos.map((x) => x.p.n), linhas },
  };
}

/* ---------- leitura de um arquivo ---------- */

export async function lerPdf(arquivo, aoProgredir) {
  // O leitor só é carregado quando alguém envia um PDF; roda dentro da própria página (sem arquivo separado).
  const [pdfjs] = await Promise.all([import("pdfjs-dist/legacy/build/pdf.mjs"), import("pdfjs-dist/legacy/build/pdf.worker.min.mjs")]);
  const buf = await arquivo.arrayBuffer();
  const tarefa = pdfjs.getDocument({ data: new Uint8Array(buf) });
  const doc = await tarefa.promise;
  const paginas = [];
  let chars = 0;
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const { linhas, itens } = await extrairPagina(page);
    page.cleanup();
    chars += linhas.join("").length;
    paginas.push({ n, linhas, itens });
    aoProgredir?.(n, doc.numPages);
    if (n % 3 === 0) await new Promise((r) => setTimeout(r, 0));
  }
  const totalPaginasDoc = doc.numPages;
  try {
    await tarefa.destroy();
  } catch {
    /* a leitura já terminou; ignorar falha ao liberar memória */
  }
  if (chars < 20) {
    return { arquivo: arquivo.name, blocos: [], erro: "Este PDF parece ser uma imagem digitalizada, sem texto para ler. Peça a versão exportada pelo sistema do diário ou lance os dados manualmente." };
  }

  const nomeArq = arquivo.name.replace(/\.pdf$/i, "").replace(/[_\-]+/g, " ");
  const tabela = blocoDeTabelas(paginas, nomeArq);
  if (tabela) return { arquivo: arquivo.name, blocos: [tabela.bloco], totalPaginas: paginas.length };
  const paginasMeta = paginas.map((p) => {
    const alunos = [];
    const cab = [];
    let achouPrimeiro = false;
    for (const l of p.linhas) {
      const a = lerLinhaAluno(l);
      if (a) {
        alunos.push(a);
        achouPrimeiro = true;
      } else if (!achouPrimeiro) cab.push(l);
      else if (!/^\d+$/.test(l)) cab.push(l);
    }
    return { n: p.n, alunos, cab, linhas: p.linhas };
  });

  // Agrupa páginas consecutivas com os mesmos metadados (herda o que faltar).
  const blocos = [];
  let herdado = { turma: null, comp: null, tipo: null, periodos: [] };
  for (const pm of paginasMeta) {
    if (!pm.alunos.length) {
      const t = detectarTurma(pm.cab);
      const c = detectarComponente(pm.cab);
      if (t) herdado.turma = t;
      if (c) herdado.comp = c;
      continue;
    }
    const cabTxt = pm.cab.slice(0, 40);
    const turma = detectarTurma(cabTxt) || herdado.turma || detectarTurma([], nomeArq);
    const comp = detectarComponente(cabTxt) || herdado.comp || detectarComponente([], nomeArq);
    const tipo = detectarTipo(cabTxt, nomeArq, pm.alunos);
    let periodos = periodosNoTexto(cabTxt.join(" "));
    const unicos = [...new Set(periodos)];
    const colunas = pm.linhas.some((l) => periodosNoTexto(l).length >= 2 && !lerLinhaAluno(l));
    if (!unicos.length) periodos = periodosNoTexto(nomeArq);
    const ehFinal = !colunas && !unicos.length && /resultado\s+final|m[ée]dia\s+final|nota\s+final|situa[çc][ãa]o\s+final/i.test(cabTxt.join(" "));
    const periodoUnico = ehFinal ? 99 : !colunas && [...new Set(periodos)].length === 1 ? periodos[0] : null;
    const colPeriodos = colunas ? [...new Set(periodos)].sort() : null;
    const rotulos = tipo === "frequencia" ? detectarRotulos(pm.cab) : [];
    herdado = { turma, comp, tipo, periodos };
    const ult = blocos[blocos.length - 1];
    const mesmo = ult && ult.turma === turma && ult.comp === comp && ult.tipo === tipo && ult.periodo === periodoUnico && JSON.stringify(ult.colPeriodos) === JSON.stringify(colPeriodos);
    if (mesmo) {
      ult.paginas.push(pm.n);
      ult.linhas.push(...pm.alunos);
    } else {
      blocos.push({ turma, comp, nomeComp: detectarNomeComponente(cabTxt, nomeArq), tipo, periodo: periodoUnico, colPeriodos, rotulos, paginas: [pm.n], linhas: [...pm.alunos] });
    }
  }
  return { arquivo: arquivo.name, blocos, totalPaginas: totalPaginasDoc };
}

/* ---------- da leitura para valores prontos ---------- */

export function prepararBloco(b, id, arquivo, jaImportados = {}) {
  const turma = b.turma;
  let comp = b.comp;
  const permitidos = turma ? componentesDaTurma(turma) : ["robotica", "ia"];
  if (turma && !comp && permitidos.length === 1) comp = permitidos[0];
  if (turma && b.tipo === "frequencia" && !comp && permitidos.length > 1) comp = "ambos";
  const modo = b.tipo === "frequencia" ? (b.linhas.some((l) => l.valores.some((v) => v?.pct)) ? "percent" : b.rotulos.includes("freq") && !b.rotulos.includes("faltas") ? "percent" : "faltas") : "nota";
  let periodo = b.periodo;
  if (!periodo && !b.colPeriodos && turma && comp && comp !== "ambos") {
    const usados = jaImportados[`${turma}|${comp}|${b.tipo}`] || [];
    periodo = [1, 2, 3, 4].find((p) => !usados.includes(p)) || 1;
    return { ...b, id, arquivo, modo, comp, periodo, periodoIncerto: true, incluir: true };
  }
  return { ...b, id, arquivo, modo, comp, periodoIncerto: !periodo && !b.colPeriodos, incluir: true };
}

// Converte as linhas de um bloco em { nome, valores:[{tipo, periodo, valor}] }.
export function valoresDoBloco(b) {
  const out = [];
  for (const l of b.linhas) {
    const nums = l.valores;
    const lista = [];
    const pegar = (v, tipo, periodo) => {
      if (!v) return;
      lista.push({ tipo, periodo, valor: v.n });
    };
    if (b.colPeriodos?.length) {
      b.colPeriodos.forEach((p, idx) => {
        const v = nums[idx];
        if (!v) return;
        if (b.tipo === "notas") pegar({ n: v.n > 10 && v.n <= 100 ? v.n / 10 : v.n }, "notas", p);
        else if (b.modo === "percent") pegar(v, "freq", p);
        else pegar(v, "faltas", p);
      });
    } else if (b.periodo) {
      const naoNulos = nums.filter(Boolean);
      if (b.tipo === "notas") {
        const v = naoNulos[naoNulos.length - 1];
        if (v) pegar({ n: Math.min(10, v.n > 10 && v.n <= 100 ? v.n / 10 : v.n) }, "notas", b.periodo);
      } else if (b.modo === "percent") {
        const cand = naoNulos.filter((v) => v.pct);
        const v = cand.length ? cand[cand.length - 1] : naoNulos[naoNulos.length - 1];
        if (v) pegar({ n: Math.min(100, v.n) }, "freq", b.periodo);
      } else {
        const rot = b.rotulos || [];
        let v = null;
        if (rot.length && rot.length === nums.length) {
          const ix = rot.indexOf("faltas");
          if (ix >= 0) v = nums[ix];
        }
        if (!v) v = naoNulos[naoNulos.length - 1];
        if (v) pegar(v, "faltas", b.periodo);
      }
    }
    if (lista.length) out.push({ nome: l.nome, valores: lista });
  }
  return out;
}
