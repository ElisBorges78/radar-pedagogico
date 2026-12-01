// Provas: tipos, padrão de formatação e sugestão de questões a partir do conteúdo enviado.
import { semAcento } from "./domain.js";

export const LETRAS = ["A", "B", "C", "D", "E"];

export const TIPOS = [
  { id: "av1", nome: "AV1", titulo: "AV1", descricao: "10 questões: 8 objetivas (alternativas A a E) e 2 discursivas.", objetivas: 8, discursivas: 2, linhas: 17 },
  { id: "av3", nome: "AV3", titulo: "AV3", descricao: "10 questões objetivas, com alternativas de A a E.", objetivas: 10, discursivas: 0, linhas: 0 },
  { id: "segunda", nome: "2ª chamada", titulo: "AV DE 2ª CHAMADA", descricao: "5 questões discursivas.", objetivas: 0, discursivas: 5, linhas: 9 },
];
export const tipoInfo = (id) => TIPOS.find((t) => t.id === id) || TIPOS[0];

const maiusc = (t) => String(t || "").toLocaleUpperCase("pt-BR");

// Título da prova, como no modelo: "AV1 DE INTELIGÊNCIA ARTIFICIAL" / "AVALIAÇÃO DO 4º PERÍODO / 2ª SÉRIE".
export function tituloDaProva(tipoId, cab) {
  const t = tipoInfo(tipoId);
  const comp = maiusc(cab.disciplina);
  const linha1 = comp ? `${t.titulo} DE ${comp}` : t.titulo;
  const partes = [cab.periodo, cab.serie].map(maiusc).filter(Boolean);
  const linha2 = partes.length ? `AVALIAÇÃO DO ${partes.join(" / ")}` : "AVALIAÇÃO";
  return [linha1, linha2];
}

// PADRÃO DE FORMATAÇÃO ÚNICO (modelo oficial da unidade) — usado por PDF e Word, em todas as AVs,
// inclusive nas provas adaptadas (que só acrescentam uma imagem em cada questão).
export const INSTRUCOES_PADRAO = [
  "1. Use caneta azul ou preta, caso a resposta seja feita a lápis, a questão será anulada.",
  "2. Caligrafia ilegível, bem desorganização, rasuras excessivas e respostas incoerentes poderão ocasionar invalidação do item.",
  "3. Os estudantes que cometerem quaisquer atos no intuito de fraudar a avaliação serão punidos conforme regras do Regimento Interno da Unidade e poderão obter nota zero.",
  "4. Os celulares deverão ser desligados durante o período de realização da prova.",
  "5. O estudante só poderá se retirar da sala após 1 hora do começo da aplicação da avaliação.",
  "6. Ao sair da sala após o término da sua avaliação, não faça barulho nas imediações das salas onde estão ocorrendo às provas.",
  "7. O estudante não poderá ausentar-se da sala de aula enquanto estiver realizando a prova.",
].join("\n");

export const FORMATO = {
  margem: 15,
  rotuloQuestao: (n) => `Questão ${String(n).padStart(2, "0")}`,
  rotuloAlternativa: (i) => `(${LETRAS[i]})`,
};

export const cabecalhoVazio = () => ({
  unidade: "CURURUPU",
  curso: "",
  professor: "ELISVANILTON BORGES",
  turma: "",
  data: "",
  disciplina: "",
  periodo: "",
  serie: "",
  valor: "10,0",
  instrucoes: INSTRUCOES_PADRAO,
});

/* ---------- análise do conteúdo ---------- */

const STOP = new Set(
  `para como mais pelo pela pelos pelas esse essa esses essas este esta estes estas isso isto aquele aquela entre sobre sendo quando onde também porque pois assim ainda cada outro outra outros outras muito muitos muita muitas quais qual quem seus suas seu sua nosso nossa nossos nossas deve devem pode podem possui possuem tambem entao então desse dessa desses dessas nesse nessa neste nesta numa uns umas aqui ali lá através durante depois antes até sempre nunca apenas somente mesmo mesma outros todo toda todos todas fazer feito feita forma modo parte partes tipo tipos exemplo exemplos slide página pagina ser estar ter foram será serão são está estão tem têm haver havia seja sejam`.split(/\s+/).map(semAcento).map((x) => x.toLowerCase()),
);
const chave = (t) => semAcento(t).toLowerCase();

function tokens(frase) {
  return (frase.match(/[\p{L}][\p{L}\p{N}-]{3,}/gu) || []).filter((w) => w.length >= 5 && !STOP.has(chave(w)));
}

export function tituloDaSecao(sec, termo) {
  const primeira = (sec.linhas[0] || "").replace(/^\d+\s*[.)-]?\s+(?=\D)/, "");
  const palavras = primeira.split(/\s+/).length;
  const bom = primeira && primeira.length <= 70 && palavras <= 10 && !/[.!?;]$/.test(primeira) && sec.linhas.length > 1;
  if (bom) return primeira;
  return `${sec.rotulo} ${sec.n}${termo ? ` — ${termo}` : ""}`;
}

function fatosDaSecao(sec) {
  const bruto = [...sec.linhas, ...sec.notas].flatMap((l) => l.split(/(?<=[.!?;])\s+/));
  const vistos = new Set();
  const fatos = [];
  for (const f of bruto) {
    const t = f.replace(/^[•\-–—*·\d.)\s]+/, "").trim();
    const n = t.split(/\s+/).length;
    if (n < 5 || n > 45 || t.length > 320) continue;
    if (t === t.toUpperCase() && /\p{L}/u.test(t)) continue; // títulos em caixa alta não viram frase de prova
    if (vistos.has(chave(t))) continue;
    vistos.add(chave(t));
    fatos.push(t);
  }
  return fatos;
}

// Organiza o conteúdo escolhido: assuntos, fatos e termos-chave.
export function analisar(secoesEscolhidas) {
  const freq = new Map();
  const forma = new Map();
  for (const s of secoesEscolhidas) {
    for (const l of [...s.linhas, ...s.notas]) {
      for (const w of tokens(l)) {
        const k = chave(w);
        freq.set(k, (freq.get(k) || 0) + 1);
        if (!forma.has(k)) forma.set(k, w);
      }
    }
  }
  const termos = [...freq.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => ({ k, texto: forma.get(k), f: freq.get(k) }));
  const assuntos = secoesEscolhidas.map((s) => {
    const fatos = fatosDaSecao(s);
    const principal = [...tokens([...s.linhas, ...s.notas].join(" "))].sort((a, b) => (freq.get(chave(b)) || 0) - (freq.get(chave(a)) || 0))[0];
    return { titulo: tituloDaSecao(s, principal), tema: principal || "", fatos, sec: s };
  });
  return { assuntos: assuntos.filter((a) => a.fatos.length || a.sec.linhas.length), termos };
}

/* ---------- sugestão de questões ---------- */

const embaralhar = (l) => {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

const nPalavras = (t) => t.split(/\s+/).filter(Boolean).length;

// Pequeno texto que contextualiza a pergunta: usa outra ideia do mesmo assunto (nunca a que contém a resposta).
function contextoDe(assunto, fatos, evitar, adaptada) {
  const limite = adaptada ? 26 : 55;
  const candidatos = fatos.filter((f) => !evitar(f));
  const partes = [];
  let total = 0;
  for (const f of adaptada ? [...candidatos].sort((a, b) => nPalavras(a) - nPalavras(b)) : candidatos) {
    const n = nPalavras(f);
    if (partes.length && total + n > limite) continue;
    if (!partes.length && n > limite + 14) continue;
    partes.push(/[.!?]$/.test(f) ? f : `${f}.`);
    total += n;
    if (partes.length >= (adaptada ? 1 : 2)) break;
  }
  if (partes.length) return partes.join(" ");
  return `Nas aulas, estudamos o assunto “${assunto}”, que aparece em situações reais do dia a dia e nos projetos da turma.`;
}

/* Questões no formato do modelo da unidade: texto de contexto + pergunta + cinco alternativas em frases completas. */

// Alternativas erradas de apoio (fora do assunto), no estilo do modelo: servem quando a aula não tem frases suficientes.
const DISTRATORES = [
  "Relatórios meteorológicos impressos com dados estatísticos oficiais.",
  "Softwares antivírus projetados para bloquear ataques cibernéticos em servidores governamentais.",
  "Algoritmos de criptografia bancária para proteção de dados financeiros.",
  "Transmissões de rádio em ondas curtas analógicas sem modulação digital.",
  "Códigos de barras bidimensionais impressos para acesso rápido a páginas web institucionais.",
  "Bancos de dados relacionais estruturados exclusivamente para contabilidade empresarial.",
  "Senhas criptografadas de uso único geradas por tokens de hardware físico.",
  "Manuais impressos de instruções para montagem de hardwares eletrônicos.",
  "Reunião mecânica de grandes volumes de documentos impressos em arquivos físicos.",
  "Desenvolvimento de circuitos integrados em chips de silício analógico.",
  "Avaliação de desempenho de servidores em ambientes com refrigeração líquida.",
  "Criptografia ponta a ponta de mensagens instantâneas em dispositivos móveis.",
  "Transistores a vácuo analógicos dos anos 1950.",
  "Fitas magnéticas de armazenamento de áudio de rolo aberto.",
  "Cabos coaxiais sem blindagem eletromagnética.",
  "Impressoras matriciais de impacto contínuo.",
  "Distribuição direta de panfletos impressos em feiras comerciais.",
  "Validação de conformidade legal de contratos por órgãos reguladores.",
  "Impressão gráfica em grande escala de cartazes informativos.",
  "Montagem mecânica de peças em linhas de produção industrial.",
];

const semPonto = (t) => String(t || "").trim().replace(/[.;:\s]+$/, "");
const primeiraMaiuscula = (t) => `${maiuscula(semPonto(t))}.`;
const minusculaSeArtigo = (t) => (/^(o|a|os|as|um|uma)\s/i.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);

// "X é/são Y": vira "O que são X?" e a resposta é Y.
const DEFINICAO = /^(.{3,70}?)\s+(é|são|representa|representam|significa|significam)\s+(.{15,})$/iu;
function definicaoDe(fato) {
  const m = semPonto(fato).match(DEFINICAO);
  if (!m) return null;
  const sujeito = m[1].trim();
  if (nPalavras(sujeito) > 7 || /[,:;]/.test(sujeito) || /^(que|se|quando|onde|como|porque|mas|e|ou)\s/i.test(sujeito)) return null;
  if (nPalavras(m[3]) > 30) return null;
  return { sujeito, verbo: m[2].toLowerCase(), resposta: primeiraMaiuscula(m[3]) };
}

const PERCENTUAL = /\d+(?:[.,]\d+)?\s?%/;
function numerosProximos(fato) {
  const m = fato.match(/(\d+(?:[.,]\d+)?)\s?%/);
  const v = Number(m[1].replace(",", "."));
  const passo = v >= 40 ? 10 : v >= 15 ? 5 : 2;
  const cand = new Set([v]);
  for (let k = 1; cand.size < 5 && k < 30; k++) {
    for (const x of [v + k * passo, v - k * passo]) if (x > 0 && x <= 100 && cand.size < 5) cand.add(x);
  }
  return [...cand].sort((x, y) => x - y).map((x) => `${String(x).replace(".", ",")}%`);
}

function outrasRespostas(excluir, deOutrosAssuntos, usados, n) {
  const saida = [];
  const ja = new Set([chave(excluir)]);
  for (const t of embaralhar(deOutrosAssuntos)) {
    const k = chave(t);
    if (ja.has(k)) continue;
    ja.add(k);
    saida.push(t);
    if (saida.length >= Math.ceil(n / 2)) break;
  }
  for (const t of embaralhar(DISTRATORES)) {
    if (saida.length >= n) break;
    if (usados.has(t) || ja.has(chave(t))) continue;
    ja.add(chave(t));
    saida.push(t);
  }
  for (const t of DISTRATORES) if (saida.length < n && !ja.has(chave(t))) saida.push(t);
  saida.forEach((t) => usados.add(t));
  return saida.slice(0, n);
}

const PERGUNTAS = [
  (t) => `De acordo com o material estudado sobre “${t}”, qual das alternativas apresenta uma informação correta?`,
  (t) => `Qual das alternativas abaixo está de acordo com o que foi apresentado sobre “${t}”?`,
  (t) => `Com base nos conceitos estudados sobre “${t}”, assinale a alternativa correta:`,
];
let giro = 0;

function objetivaDeFato(x, assunto, sug, fatosDoAssunto, respostasDeOutros, usados) {
  const fato = x.f;
  let enunciado;
  let certa;
  let erradas;
  let ordenar = false;
  const def = x.numero ? null : definicaoDe(fato);
  if (x.numero) {
    const lacuna = semPonto(fato).replace(PERCENTUAL, "_______");
    enunciado = `Segundo os dados apresentados, assinale o valor que completa corretamente a informação:\n“${lacuna}”`;
    certa = fato.match(PERCENTUAL)[0].replace(/\s/g, "").replace(".", ",");
    erradas = numerosProximos(fato).filter((v) => v !== certa);
    ordenar = true;
  } else if (def) {
    enunciado = `O que ${def.verbo} ${minusculaSeArtigo(def.sujeito)} de acordo com o material apresentado?`;
    certa = def.resposta;
    erradas = outrasRespostas(certa, respostasDeOutros, usados, 4);
  } else {
    enunciado = PERGUNTAS[giro++ % PERGUNTAS.length](assunto);
    certa = primeiraMaiuscula(fato);
    erradas = outrasRespostas(certa, [], usados, 4);
  }
  const alternativas = ordenar ? [certa, ...erradas].sort((p, q) => parseFloat(p) - parseFloat(q)) : embaralhar([certa, ...erradas]);
  return { tipo: "obj", assunto, sug, contexto: "", enunciado, alternativas, correta: alternativas.indexOf(certa), _fato: fato, _numero: x.numero, _fatos: fatosDoAssunto };
}

const MODELOS_DISC = [
  (t) => `Com base nos conceitos estudados, explique de que maneira “${t}” se relaciona com o que foi discutido em aula e aponte os principais pontos envolvidos:`,
  (t) => `Diante do que foi estudado, discuta a importância de “${t}” e apresente um exemplo do seu dia a dia:`,
  (t) => `Com base no material apresentado, descreva os principais pontos sobre “${t}” e justifique sua resposta:`,
  (t) => `Relacione “${t}” com uma situação real ou com um projeto que você já realizou, explicando o que aprendeu:`,
];

export function montarBanco(analise) {
  giro = 0;
  const grupos = analise.assuntos
    .map((a) => ({ a, itens: embaralhar(a.fatos).filter((f) => nPalavras(f) <= 32).map((f) => ({ f, numero: PERCENTUAL.test(f) })) }))
    .filter((g) => g.itens.length);
  // Definições primeiro; frases com percentual viram questão de valor (como a Questão 02 do modelo).
  for (const g of grupos) g.itens.sort((p, q) => (definicaoDe(q.f) ? 1 : 0) - (definicaoDe(p.f) ? 1 : 0) || (q.numero ? 1 : 0) - (p.numero ? 1 : 0));
  const respostas = new Map(grupos.map((g) => [g.a, g.itens.map((x) => (x.numero ? null : definicaoDe(x.f)?.resposta)).filter(Boolean)]));
  const usados = new Set();
  const obj = [];
  const maior = Math.max(0, ...grupos.map((g) => g.itens.length));
  for (let i = 0; i < maior; i++) {
    for (const g of grupos) {
      const x = g.itens[i];
      if (!x) continue;
      const outros = [...respostas].filter(([a]) => a !== g.a).flatMap(([, r]) => r);
      obj.push(objetivaDeFato(x, g.a.titulo, g.a.sec.imagens || [], g.a.fatos, outros, usados));
    }
  }
  // O texto de contexto não pode entregar a resposta de outra questão da prova: usa só frases que não viraram resposta.
  const respostasDaProva = new Set(obj.slice(0, 10).map((q) => q._fato));
  for (const q of obj) {
    q.contexto = contextoDe(q.assunto, q._fatos, (f) => f === q._fato || respostasDaProva.has(f) || (q._numero && PERCENTUAL.test(f)), false);
    delete q._fato; delete q._numero; delete q._fatos;
  }
  const disc = [];
  const rodadas = Math.max(1, Math.ceil(5 / Math.max(1, analise.assuntos.length)));
  for (let r = 0; r < rodadas + 2; r++) {
    analise.assuntos.forEach((a, i) => {
      const tema = /^(Slide|Página|Trecho) \d+/.test(a.titulo) ? a.tema || a.titulo : a.titulo;
      const modelo = MODELOS_DISC[(i + r) % MODELOS_DISC.length];
      const todos = a.fatos.length ? a.fatos : a.sec.linhas;
      const ctxFato = todos.length >= 2 ? todos[todos.length - 1] : null;
      const base = ctxFato ? todos.filter((f) => f !== ctxFato) : todos;
      disc.push({
        contexto: ctxFato ? contextoDe(a.titulo, [ctxFato], () => false, false) : `Nas aulas, estudamos o assunto “${tema}”, que aparece em situações reais do dia a dia e em projetos da turma.`,
        tipo: "disc",
        assunto: a.titulo,
        sug: a.sec.imagens || [],
        enunciado: modelo(tema),
        resposta: base.slice(0, 3).map((f) => `• ${f}`).join("\n"),
        linhas: 17,
      });
    });
  }
  return { obj, disc };
}

// Monta a prova do tipo escolhido, espalhando os assuntos.
export function montarProva(tipoId, banco) {
  const t = tipoInfo(tipoId);
  const vazioObj = () => ({ tipo: "obj", assunto: "", sug: [], contexto: "", enunciado: "", alternativas: ["", "", "", "", ""], correta: 0 });
  const vazioDisc = () => ({ tipo: "disc", assunto: "", sug: [], contexto: "", enunciado: "", resposta: "", linhas: t.linhas || 12 });
  const questoes = [];
  for (let i = 0; i < t.objetivas; i++) questoes.push({ ...(banco.obj[i] || vazioObj()), banco: banco.obj[i] ? i : -1 });
  for (let i = 0; i < t.discursivas; i++) {
    const k = banco.disc.length ? i % banco.disc.length : -1;
    questoes.push({ ...(banco.disc[k] || vazioDisc()), linhas: t.linhas || 12, banco: k });
  }
  return questoes;
}

export function valorPorQuestao(valorTexto, n) {
  const v = Number(String(valorTexto).replace(",", "."));
  if (!n || !isFinite(v) || v <= 0) return "";
  return (v / n).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
}

// "(1,0 ponto)" / "(2,0 pontos)", como no modelo.
export function rotuloPontos(valor) {
  if (!valor) return "";
  const num = Number(String(valor).replace(",", "."));
  return `(${valor} ${num > 1 ? "pontos" : "ponto"})`;
}

export function problemas(questoes, adaptada = false) {
  const lista = [];
  questoes.forEach((q, i) => {
    if (!(q.contexto || "").trim()) lista.push(`Questão ${i + 1}: falta o texto de contexto.`);
    if (!q.enunciado.trim()) lista.push(`Questão ${i + 1}: falta o enunciado.`);
    if (q.tipo === "obj" && q.alternativas.some((a) => !a.trim())) lista.push(`Questão ${i + 1}: complete as cinco alternativas.`);
    if (q.tipo === "obj" && new Set(q.alternativas.map((a) => chave(a))).size < 5 && q.alternativas.every((a) => a.trim())) lista.push(`Questão ${i + 1}: há alternativas repetidas.`);
    if (adaptada && !q.imagem) lista.push(`Questão ${i + 1}: a prova adaptada pede uma imagem para contextualizar.`);
  });
  return lista;
}
