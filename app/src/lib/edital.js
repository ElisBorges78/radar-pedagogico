// Leitura do edital: extrai o texto (PDF ou TXT) e identifica matérias e tópicos
// do conteúdo programático.

/* ------------------------------------------------------------------ */
/* Extração de texto                                                   */
/* ------------------------------------------------------------------ */

export async function extrairTextoPdf(arquivo, aoProgredir) {
  const pdfjs = await import("pdfjs-dist");
  const worker = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;

  const dados = new Uint8Array(await arquivo.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data: dados }).promise;
  const paginas = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const pagina = await pdf.getPage(i);
    const conteudo = await pagina.getTextContent();
    let saida = "";
    let ultimoY = null;
    for (const item of conteudo.items) {
      if (typeof item.str !== "string") continue;
      const y = item.transform ? item.transform[5] : null;
      if (ultimoY !== null && y !== null && Math.abs(y - ultimoY) > 3 && !saida.endsWith("\n")) saida += "\n";
      saida += item.str;
      if (item.hasEOL && !saida.endsWith("\n")) saida += "\n";
      if (y !== null) ultimoY = y;
    }
    paginas.push(saida);
    if (aoProgredir) aoProgredir(i, pdf.numPages);
  }
  return paginas.join("\n");
}

export async function extrairTexto(arquivo, aoProgredir) {
  const nome = (arquivo.name || "").toLowerCase();
  if (arquivo.type === "application/pdf" || nome.endsWith(".pdf")) {
    return extrairTextoPdf(arquivo, aoProgredir);
  }
  return arquivo.text();
}

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

function maioria(s) {
  const up = (s.match(/[A-ZÀ-ÝÇ]/g) || []).length;
  const low = (s.match(/[a-zà-ÿ]/g) || []).length;
  return up >= 4 && up / (up + low) >= 0.8;
}

const PEQUENAS = new Set(["de", "da", "do", "das", "dos", "e", "em", "a", "o", "para", "com", "no", "na", "nos", "nas", "ao", "à", "ou"]);

function bonito(s) {
  const t = s.replace(/\s+/g, " ").replace(/[\s:.\-–]+$/, "").trim();
  if (!maioria(t)) return t;
  return t
    .toLowerCase()
    .split(" ")
    .map((w, i) => {
      if (/^[ivx]{1,4}$/.test(w)) return w.toUpperCase();
      if (i > 0 && PEQUENAS.has(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

function removerRepetidas(texto) {
  const linhas = texto.split("\n");
  const chave = (l) => l.replace(/\s*\d{1,3}$/, "").trim().toLowerCase();
  const cont = new Map();
  for (const l of linhas) {
    if (l.length < 12 || l.length > 140) continue;
    const k = chave(l);
    cont.set(k, (cont.get(k) || 0) + 1);
  }
  const vistas = new Set();
  return linhas
    .filter((l) => {
      const k = chave(l);
      if ((cont.get(k) || 0) < 4) return true;
      if (/[a-zà-ÿ]/.test(l) && !/\d$/.test(l) && !maioria(l)) return true;
      if (vistas.has(k)) return false;
      vistas.add(k);
      return true;
    })
    .join("\n");
}

function limparTexto(bruto) {
  return removerRepetidas(bruto
    .replace(/\r/g, "")
    .replace(/\u00ad/g, "")
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/([a-zà-ÿ])-\n(?=[a-zà-ÿ])/g, "$1")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => !/^(p[áa]gina|p[áa]g\.?)\s*\d+(\s*(de|\/)\s*\d+)?$/i.test(l) && !/^\d{1,3}$/.test(l))
    .join("\n"));
}

/* ------------------------------------------------------------------ */
/* Detecção de matérias                                                */
/* ------------------------------------------------------------------ */

const PRETO =
  /^(bibliografia|refer[êe]ncias|observa|aten[çc][ãa]o|cargos?\b|empregos?\b|n[íi]vel|anexo|conte[úu]dos?\b|programas?\b|provas?\b|parte\b|fase\b|etapa|edital|tabela|quadro|disciplinas?\b|mat[ée]rias?\b|notas?\b|legenda|quest[õo]es|estrutura|data\b|sum[áa]rio|[íi]ndice|p[áa]gina|obs\b|importante|temas?\b|t[óo]picos?\b|itens?\b|c[óo]digo|lota[çc][ãa]o|vagas?\b|requisitos?\b|atribui[çc][õo]es|inscri|resultado|recurso|nome\b|total|pontos?\b|peso)/i;

const CONHECIDAS =
  /^(l[ií]ngua\s+(portuguesa|inglesa|espanhola|estrangeira)|portugu[eê]s|ingl[eê]s|espanhol|reda[çc][ãa]o|matem[áa]tica(\s+financeira)?|racioc[ií]nio\s+l[óo]gico(\s*[-–]?\s*matem[áa]tico)?|inform[áa]tica|no[çc][õo]es\s+de\s+\S.*|atualidades|conhecimentos\s+(gerais|espec[íi]ficos|institucionais|b[áa]sicos|pedag[óo]gicos|regionais|locais)(\s+.*)?|direito\s+\S.*|legisla[çc][ãa]o(\s+.*)?|administra[çc][ãa]o(\s+.*)?|contabilidade(\s+.*)?|[ée]tica(\s+.*)?|arquivologia|hist[óo]ria(\s+.*)?|geografia(\s+.*)?|biologia|f[ií]sica|qu[ií]mica|estat[ií]stica|economia|auditoria(\s+.*)?|finan[çc]as\s+p[úu]blicas|or[çc]amento\s+p[úu]blico|gest[ãa]o\s+.*|pol[ií]ticas?\s+p[úu]blicas?|sa[úu]de\s+p[úu]blica|enfermagem|atendimento\s+.*|aten[çc][ãa]o\s+.*)$/i;

function detectarTitulo(linha) {
  const l = linha.trim().replace(/^(disciplina|mat[ée]ria)\s*[:\-–]\s*/i, "");
  const sep = l.match(/^(.{3,90}?)(?::|\s[–—-]\s)\s*(.*)$/);
  const cand = (sep ? sep[1] : l).trim();
  const resto = sep ? sep[2] : "";
  if (cand.length < 4 || cand.length > 90) return null;
  if (/^\d/.test(cand) || PRETO.test(cand)) return null;
  if (!/^[A-ZÀ-Ý]/.test(cand) || /^(de|da|do|das|dos|e|ou|em|no|na)\s/i.test(cand) && !maioria(cand.slice(0, 3))) return null;
  if (/[.;]\s+\S/.test(cand) || /\d+\.\s/.test(cand)) return null;
  const maius = maioria(cand);
  const conhecida = CONHECIDAS.test(cand) && !/[,;]/.test(cand);
  if (sep) {
    return maius || conhecida ? { nome: bonito(cand), resto } : null;
  }
  if (l.length <= 70 && !/[.;,]$/.test(l) && (maius || (conhecida && l.length <= 60))) {
    return { nome: bonito(cand), resto: "" };
  }
  return null;
}

const RE_PERFIL = /^[A-Z]{2,8}\s*[–—-]\s*[A-ZÀ-Ý][A-ZÀ-Ý0-9 ,/&]{3,60}$/;

const RE_CARGO = /^(cargos?|empregos?|fun[çc][ãa]o)\s*(n[ºo°.]*\s*)?\d*\s*[:\-–]\s*(.{3,100})$/i;

/* ------------------------------------------------------------------ */
/* Divisão em tópicos                                                  */
/* ------------------------------------------------------------------ */

const ANTES_INVALIDO =
  /^(art|arts|artigo|artigos|n[ºo°]|lei|leis|de|do|da|§|inc|inciso|item|cap|t[ií]tulo|se[çc][ãa]o|e|ou|a|à|às|até|entre|por|em|no|na|nos|nas|para|com|ao|aos|decreto|emenda|ec|cf)$/i;

function porNumeracao(t) {
  const marcas = [];
  let pos = 0;
  let n = 1;
  for (;;) {
    const re = new RegExp(`(^|[\\s;:,)]|\\)\\.)(${n})(?:\\s*[.)\\-–]\\s*|\\s+)(?=[A-Za-zÀ-ÿ“"(])`, "g");
    re.lastIndex = pos;
    let achou = null;
    let m;
    while ((m = re.exec(t))) {
      const inicio = m.index + m[1].length;
      const antes = t.slice(Math.max(0, m.index - 24), inicio).trim().split(/\s+/).pop() || "";
      if (inicio === 0 || !ANTES_INVALIDO.test(antes.replace(/[.,;:]+$/, ""))) {
        achou = { inicio, fim: m.index + m[0].length };
        break;
      }
    }
    if (!achou) break;
    marcas.push(achou);
    pos = achou.fim;
    n++;
  }
  return marcas.map((m, i) => t.slice(m.fim, i + 1 < marcas.length ? marcas[i + 1].inicio : t.length));
}

function porSubnumeracao(t) {
  const re = /(^|\s)(\d{1,2}(?:\.\d{1,2}){1,3})\.?\s+(?=[A-ZÀ-ÿ])/g;
  const marcas = [];
  let m;
  while ((m = re.exec(t))) marcas.push({ inicio: m.index + m[1].length, fim: m.index + m[0].length });
  return marcas.map((mm, i) => t.slice(mm.fim, i + 1 < marcas.length ? marcas[i + 1].inicio : t.length));
}

function cortar(texto, max) {
  if (texto.length <= max) return texto;
  const corte = texto.lastIndexOf(" ", max);
  return texto.slice(0, corte > max * 0.6 ? corte : max).trim() + "…";
}

function montarTopico(segmento) {
  const seg = segmento.trim().replace(/^[-•–·*]\s*/, "").replace(/[;\s]+$/, "").replace(/\.$/, "");
  const dois = seg.indexOf(":");
  let titulo = seg;
  let detalhe = "";
  if (dois > 4 && dois <= 110) {
    titulo = seg.slice(0, dois).trim();
    detalhe = seg.slice(dois + 1).trim();
  } else if (seg.length > 110) {
    titulo = cortar(seg, 110);
    detalhe = seg;
  }
  if (maioria(titulo)) titulo = bonito(titulo);
  return { titulo, detalhe: detalhe.slice(0, 1500), len: seg.length };
}

export function dividirTopicos(texto) {
  let plano = texto.replace(/\s*\n\s*/g, " ").replace(/\s+/g, " ").trim();
  const b = plano.search(/\b(bibliografia|refer[êe]ncias\s+bibliogr[áa]ficas)\b[\s:]/i);
  if (b > 20) plano = plano.slice(0, b).trim();
  if (!plano) return [];

  let segs = porNumeracao(plano);
  if (segs.length < 2) {
    const sub = porSubnumeracao(plano);
    if (sub.length >= 2) segs = sub;
  }
  if (segs.length < 2) {
    const linhas = texto.split("\n").map((s) => s.trim()).filter(Boolean);
    if (linhas.length >= 3 && linhas.every((l) => l.length < 160)) {
      segs = linhas.map((l) => l.replace(/^([-•–·*]|[a-z]\))\s*/i, ""));
    } else if (plano.includes(";")) {
      segs = plano.split(/;\s*/);
    } else {
      segs = plano.split(/\.\s+(?=[A-ZÀ-Ý])/);
    }
  }
  return segs
    .map((s) => s.trim())
    .filter((s) => s.length >= 3)
    .map(montarTopico)
    .filter((t) => t.titulo.length >= 3);
}

/* ------------------------------------------------------------------ */
/* Análise completa                                                    */
/* ------------------------------------------------------------------ */

function separarSubAreas(linhas) {
  const saida = [];
  for (const l of linhas) {
    const partes = l.split(/(?<=[.;)]\s)(?=\d{1,2}\.\s+[A-ZÀ-Ý][A-ZÀ-Ý0-9 ,/&()-]{5,}:)/);
    for (const p of partes) saida.push(p.replace(/^\d{1,2}\.\s+(?=[A-ZÀ-Ý][A-ZÀ-Ý0-9 ,/&()-]{5,}:)/, ""));
  }
  return saida;
}

function juntarTitulosQuebrados(linhas) {
  const out = [];
  for (let i = 0; i < linhas.length; i++) {
    const l = linhas[i];
    const n = linhas[i + 1];
    if (n && /^(\d{1,2}\.\s+)?[A-ZÀ-Ý][A-ZÀ-Ý ,/&()-]{6,}$/.test(l) && /^[A-ZÀ-Ý][A-ZÀ-Ý ,/&()-]{2,}:/.test(n) && !/^(art|lei)\b/i.test(l)) {
      out.push(l + " " + n);
      i++;
    } else out.push(l);
  }
  return out;
}

function analisarRegiao(linhasBrutas) {
  const linhas = separarSubAreas(juntarTitulosQuebrados(linhasBrutas));
  const discs = [];
  let cargoAtual = null;
  let atual = null;
  const fechar = () => {
    if (!atual) return;
    const blocos = [];
    const junto = atual.buf.join(" ").replace(/\s+/g, " ");
    const re = /(?:^|[.;)]\s)(?:\d{1,2}\.\s+)?([A-ZÀ-Ý][A-ZÀ-Ý0-9 ,/&()-]{7,}):\s/g;
    const marcas = [];
    let mm;
    while ((mm = re.exec(junto))) marcas.push({ ini: mm.index + (mm[0].startsWith(".") || mm[0].startsWith(";") || mm[0].startsWith(")") ? 1 : 0), nome: mm[1], fim: mm.index + mm[0].length });
    if (marcas.length >= 2 || (marcas.length === 1 && marcas[0].ini > 40)) {
      const antes = junto.slice(0, marcas[0].ini).trim();
      if (antes) blocos.push({ nome: atual.nome, texto: antes });
      marcas.forEach((m, i) => blocos.push({ nome: bonito(m.nome), texto: junto.slice(m.fim, i + 1 < marcas.length ? marcas[i + 1].ini : junto.length) }));
    } else {
      blocos.push({ nome: atual.nome, texto: atual.buf.join("\n") });
    }
    for (const b of blocos) {
      const topicos = dividirTopicos(b.texto);
      if (!topicos.length) continue;
      const nome = b.nome.replace(/\s*\(.*\)\s*$/, "");
      const existente = discs.find((d) => d.nome.toLowerCase() === nome.toLowerCase() && d.cargo === atual.cargo);
      if (!existente) discs.push({ nome, cargo: atual.cargo, topicos });
      else if (topicos.length > existente.topicos.length) existente.topicos = topicos;
    }
    atual = null;
  };
  for (const linha of linhas) {
    if (!linha) continue;
    const cg = linha.match(RE_CARGO);
    if (cg) {
      fechar();
      cargoAtual = bonito(cg[3]);
      continue;
    }
    if (RE_PERFIL.test(linha) && !/^(art|lei|cf|ec)\b/i.test(linha)) {
      fechar();
      cargoAtual = bonito(linha).replace(/^Api\b/, "API").replace(/\bTi\b/g, "TI");
      atual = { nome: "Conhecimentos específicos", cargo: cargoAtual, buf: [] };
      continue;
    }
    const t = detectarTitulo(linha);
    const ult = atual && atual.buf.length ? atual.buf[atual.buf.length - 1] : "";
    const fortes = /^[A-ZÀ-Ý][A-ZÀ-Ý ,\-–()/]{3,}(:|\s*\(|$)/.test(linha);
    const titulosQuebrado = ult && /[A-ZÀ-Ý]{3,}$/.test(ult) && /^[A-ZÀ-Ý][A-ZÀ-Ý ,\-–()/]{3,}:/.test(linha);
    const continuacao = titulosQuebrado || !fortes && ult && (!/[.;:!?)]$/.test(ult) || /(^|\s)\d{1,2}(\.\d{1,2})*\.$/.test(ult)) && !/^[A-ZÀ-Ý ]+$/.test(ult);
    if (t && !continuacao) {
      fechar();
      atual = { nome: t.nome, cargo: cargoAtual, buf: t.resto ? [t.resto] : [] };
    } else if (atual) {
      atual.buf.push(linha);
    }
  }
  fechar();
  return discs;
}

const RE_SECAO =
  /(conte[úu]dos?\s+program[áa]ticos?|programas?\s+(das|de|da)\s+(provas?|disciplinas?|prova\s+objetiva)|conte[úu]dos?\s+(das|de)\s+provas?|conhecimentos\s+exigidos)/i;

function recortar(linhas, i) {
  let fim = Math.min(linhas.length, i + 4000);
  for (let j = i + 1; j < fim; j++) {
    if (/^anexo\s+[ivxlc\d]+/i.test(linhas[j])) {
      const vizinho = (linhas[j] + " " + (linhas[j + 1] || "") + " " + (linhas[j + 2] || "")).toLowerCase();
      if (!/conte[úu]do|programa/.test(vizinho)) {
        fim = j;
        break;
      }
    }
  }
  return linhas.slice(i, fim);
}

function siglas(t) {
  return t
    .replace(/\(([A-Za-z]{2,8}(?:\/[A-Za-z]{2,8})?)\)/g, (_, x) => "(" + x.toUpperCase() + ")")
    .replace(/([–—-]\s)([A-Za-z]{2,5})$/, (_, a, b) => a + b.toUpperCase());
}

function detectarNomeConcurso(linhas, nomeArquivo) {
  const topo = linhas.slice(0, 80);
  const ehOrgao = (l) => /^(secretaria|minist[ée]rio)/i.test(l);
  const candidatos = topo.filter(
    (l) =>
      !/^\d/.test(l) &&
      !/[,.;]$/.test(l) &&
      l.length >= 8 &&
      l.length <= 110 &&
      /(ag[êe]ncia|prefeitura|tribunal|c[âa]mara|minist[ée]rio|secretaria|pol[ií]cia|instituto|universidade|banco|governo|assembleia|conselho|defensoria|procuradoria|funda[çc][ãa]o|companhia|c[oó]rpo|autarquia|justi[çc]a|receita|senado)/i.test(l),
  );
  const orgao = candidatos.find((l) => !ehOrgao(l)) || candidatos[0];
  if (orgao) return siglas(bonito(orgao).replace(/\s+\d{1,3}$/, "")).slice(0, 90);
  const edital = topo.find((l) => l.length >= 8 && l.length <= 110 && /(concurso\s+p[úu]blico|processo\s+seletivo|edital)/i.test(l));
  if (edital) return bonito(edital).slice(0, 90);
  return (nomeArquivo || "Meu concurso").replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").slice(0, 90);
}

const BANCAS_RE = [
  [/cebraspe|cespe/i, "Cebraspe"],
  [/funda[çc][ãa]o\s+getulio\s+vargas|\bFGV\b/i, "FGV"],
  [/funda[çc][ãa]o\s+carlos\s+chagas|\bFCC\b/, "FCC"],
  [/\bvunesp\b/i, "Vunesp"],
  [/\bibfc\b/i, "IBFC"],
  [/\bquadrix\b/i, "Quadrix"],
  [/instituto\s+aocp|\baocp\b/i, "Instituto AOCP"],
  [/cesgranrio/i, "Cesgranrio"],
  [/consulplan/i, "Consulplan"],
  [/\bidecan\b/i, "Idecan"],
  [/fundatec/i, "Fundatec"],
  [/\biades\b/i, "IADES"],
  [/instituto\s+access/i, "Instituto Access"],
];

export function detectarBanca(texto) {
  const topo = texto.slice(0, 15000);
  let melhor = "";
  let pos = Infinity;
  for (const [re, nome] of BANCAS_RE) {
    const i = topo.search(re);
    if (i >= 0 && i < pos) {
      pos = i;
      melhor = nome;
    }
  }
  return melhor;
}

export function analisarEdital(textoBruto, nomeArquivo = "") {
  const limpo = limparTexto(textoBruto);
  const linhas = limpo.split("\n");

  const candidatos = [];
  linhas.forEach((l, i) => {
    if (RE_SECAO.test(l) && l.length < 160) candidatos.push(i);
  });

  let melhor = { discs: [], score: -1 };
  const regioes = candidatos.length ? candidatos.map((i) => recortar(linhas, i)) : [linhas];
  for (const reg of regioes) {
    const discs = analisarRegiao(reg);
    const score = discs.reduce((s, d) => s + Math.min(d.topicos.length, 30), 0) + discs.length * 5;
    if (score > melhor.score) melhor = { discs, score };
  }

  let cargos = [...new Set(melhor.discs.map((d) => d.cargo).filter(Boolean))];
  if (!cargos.length) {
    const m = linhas.slice(0, 40).join(" ").match(/cargo\s+de\s+([A-ZÀ-Ý][^.,;:]{3,70}?)(?=\s+(da|do|de|no|na|em|mediante|,|\.)|\s*$)/);
    if (m) cargos = [bonito(m[1])];
  }
  return {
    titulo: detectarNomeConcurso(linhas, nomeArquivo),
    cargos,
    banca: detectarBanca(textoBruto),
    disciplinas: melhor.discs,
    caracteres: limpo.length,
  };
}

export const EDITAL_EXEMPLO = `PREFEITURA MUNICIPAL DE EXEMPLO
EDITAL Nº 01/2026 – CONCURSO PÚBLICO

ANEXO II – CONTEÚDO PROGRAMÁTICO

LÍNGUA PORTUGUESA: 1 Compreensão e interpretação de textos de gêneros variados. 2 Reconhecimento de tipos e gêneros textuais. 3 Domínio da ortografia oficial. 4 Emprego das classes de palavras. 5 Sintaxe da oração e do período. 6 Pontuação. 7 Concordância nominal e verbal. 8 Regência nominal e verbal. 9 Emprego do sinal indicativo de crase. 10 Significação das palavras.

MATEMÁTICA E RACIOCÍNIO LÓGICO: 1 Conjuntos numéricos: operações e propriedades. 2 Razão e proporção. 3 Regra de três simples e composta. 4 Porcentagem. 5 Juros simples e compostos. 6 Equações do 1º e 2º graus. 7 Geometria plana: áreas e perímetros. 8 Proposições e conectivos lógicos. 9 Tabelas-verdade e equivalências. 10 Análise combinatória e probabilidade.

NOÇÕES DE INFORMÁTICA: 1 Conceitos de hardware e software. 2 Sistema operacional Windows: arquivos, pastas e atalhos. 3 Editores de texto e planilhas eletrônicas. 4 Navegação na internet e correio eletrônico. 5 Segurança da informação: vírus, backup e boas práticas.

DIREITO CONSTITUCIONAL: 1 Princípios fundamentais da Constituição Federal. 2 Direitos e garantias fundamentais: direitos individuais e coletivos, direitos sociais e nacionalidade. 3 Organização do Estado: União, estados, Distrito Federal e municípios. 4 Administração pública: princípios e servidores públicos. 5 Poder Legislativo, Poder Executivo e Poder Judiciário. 6 Defesa do Estado e das instituições democráticas.

DIREITO ADMINISTRATIVO: 1 Estado, governo e administração pública. 2 Princípios da administração pública. 3 Poderes administrativos. 4 Atos administrativos. 5 Licitações e contratos: Lei nº 14.133/2021. 6 Servidores públicos: regime jurídico e responsabilidade. 7 Improbidade administrativa. 8 Controle da administração pública.

ANEXO III – ATRIBUIÇÕES DOS CARGOS
Atender o público e executar tarefas administrativas.
`;
