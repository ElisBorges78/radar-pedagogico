// Documentos do conselho de classe (atas, relatórios, observações em PDF, Word, PowerPoint ou texto).
// Tudo é lido no navegador: o texto vira "assuntos" (temas), frases de destaque e estudantes citados.
// O que fica guardado é só o resumo (não o arquivo inteiro).
import { chaveNome, semAcento } from "./domain.js";

export const MAX_DOCUMENTOS = 25;

export const TEMAS = [
  { id: "frequencia", titulo: "Frequência e evasão", re: /\b(faltas?|faltou|faltando|faltosos?|frequenc\w*|infrequen\w*|ausenc\w*|ausent\w*|evas\w*|abandon\w*|atrasos?|presenca)\b/g },
  { id: "rendimento", titulo: "Notas e rendimento", re: /\b(notas?|medias?|rendimento|reprov\w*|aprova\w*|recupera\w*|desempenho|abaixo da media|baixo rendimento|conceito)\b/g },
  { id: "aprendizagem", titulo: "Dificuldades de aprendizagem", re: /\b(dificuldades?|defasag\w*|leitura|escrita|interpreta\w*|raciocinio|aprendizagem|lacunas?|nao consegue\w*|nao acompanha\w*|compreens\w*)\b/g },
  { id: "comportamento", titulo: "Comportamento e convivência", re: /\b(comportament\w*|indisciplin\w*|conflitos?|desrespeit\w*|agress\w*|celular|conversa\w*|bagunca|disciplina\w*|advertencia|ocorrencias?|bullying)\b/g },
  { id: "inclusao", titulo: "Inclusão e atendimento especializado", re: /\b(tdah|autis\w*|deficienc\w*|laudos?|neuro\w*|aee|inclusa\w*|inclusiv\w*|necessidades especiais|dislexia|baixa visao|adaptad\w*|adaptacao|adaptacoes)\b/g },
  { id: "socioemocional", titulo: "Saúde e aspectos emocionais", re: /\b(ansiedade|emociona\w*|depress\w*|saude mental|psicolog\w*|luto|autoestima|desmotiva\w*|desanim\w*|sofriment\w*|saude|apatia|isolament\w*)\b/g },
  { id: "familia", titulo: "Família e responsáveis", re: /\b(familia\w*|familiar\w*|responsaveis|responsavel|pais|maes?|mae|reuniao de pais|contato com)\b/g },
  { id: "intervencoes", titulo: "Intervenções e encaminhamentos", re: /\b(intervenc\w*|reforco|monitoria|plano de acao|estrategias?|encaminh\w*|acompanhamento|plantao|recomposicao|projetos?|proposta\w*|tutoria|atendimento individual)\b/g },
  { id: "destaques", titulo: "Destaques positivos", re: /\b(destaques?|destacou|elogi\w*|excelente|parabeni\w*|protagonis\w*|participativ\w*|melhora\w*|melhorou|evolu\w*|avanc\w*|engajad\w*|exemplo)\b/g },
  { id: "estrutura", titulo: "Estrutura e recursos", re: /\b(laboratorio|equipamentos?|internet|material|materiais|kits?|computadores?|infraestrutura|sala de aula|climatizacao|recursos)\b/g },
  { id: "indicadores", titulo: "Números e indicadores citados", re: /(\d+[,.]?\d*\s?%|\b\d+\s+(alunos|estudantes|turmas|faltas|aulas)\b)/g },
];

// Assuntos do planejamento coletivo (encontros com os professores).
export const TEMAS_PLANO = [
  { id: "objetivos", titulo: "Objetivos e metas", re: /\b(objetiv\w*|metas?|finalidade|competenc\w*|habilidades?|aprendizagens? esperad\w*|resultados? esperad\w*)\b/g },
  { id: "conteudos", titulo: "Conteúdos e currículo", re: /\b(conteudos?|curricul\w*|bncc|ementa|unidades?|eixos?|tematic\w*|sequencia didatica|habilidades)\b/g },
  { id: "metodologias", titulo: "Metodologias e estratégias de aula", re: /\b(metodolog\w*|estrategias?|praticas?|oficinas?|gamifica\w*|sala de aula invertida|mao na massa|aprendizagem baseada)\b/g },
  { id: "interdisciplinar", titulo: "Trabalho em equipe e interdisciplinar", re: /\b(interdisciplin\w*|integra\w*|parcerias?|coletiv\w*|colabora\w*|articula\w*|em conjunto|conjunt\w*|equipe)\b/g },
  { id: "avaliacao", titulo: "Avaliação", re: /\b(avalia\w*|provas?|instrumentos?|criterios?|rubricas?|diagnostic\w*|simulados?|feedback|devolutiva\w*)\b/g },
  { id: "recuperacao", titulo: "Reforço e recomposição da aprendizagem", re: /\b(reforco|recupera\w*|recomposi\w*|defasag\w*|nivelamento|monitoria|dificuldades?|lacunas?|baixo rendimento)\b/g },
  { id: "inclusao", titulo: "Inclusão e acessibilidade", re: /\b(tdah|autis\w*|deficienc\w*|laudos?|aee|inclusa\w*|inclusiv\w*|dislexia|baixa visao|adaptad\w*|adaptacao|adaptacoes|acessibilidade)\b/g },
  { id: "recursos", titulo: "Recursos e estrutura", re: /\b(laboratorio|equipamentos?|internet|materiais?|kits?|computadores?|infraestrutura|recursos|tecnologia\w*)\b/g },
  { id: "calendario", titulo: "Prazos e calendário", re: /(\b(prazos?|calendario|cronograma|bimestre\w*|semanas?|reuniao|reunioes|datas?|periodos?)\b|\b\d{1,2}\/\d{1,2}\b)/g },
  { id: "encaminhamentos", titulo: "Combinados e responsabilidades", re: /\b(responsave\w*|combinad\w*|ficou definido|deliber\w*|encaminh\w*|providenc\w*|acoes|acao|compromiss\w*)\b/g },
  { id: "formacao", titulo: "Formação e apoio aos professores", re: /\b(formacao|capacita\w*|estudos?|orienta\w*|apoio|acompanhamento pedagogico|troca de experiencias)\b/g },
  { id: "indicadores", titulo: "Números e indicadores citados", re: /(\d+[,.]?\d*\s?%|\b\d+\s+(alunos|estudantes|turmas|faltas|aulas)\b)/g },
];

const EXT_TEXTO = /\.(txt|md|csv)$/i;
export const EXTENSOES_ACEITAS = ".pdf,.docx,.pptx,.txt,.md,.csv";
export const ehDocumento = (nome) => /\.(pdf|docx|pptx|txt|md|csv)$/i.test(nome);
export const ehTextoSimples = (nome) => EXT_TEXTO.test(nome);

const corta = (s, n = 240) => (s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, "") + "…");

// Quebra o texto lido em frases/linhas curtas e legíveis.
export function frasesDoTexto(secoes) {
  const linhas = [];
  for (const s of secoes) for (const l of [...(s.linhas || []), ...(s.notas || [])]) linhas.push(String(l));
  const out = [];
  const vistos = new Set();
  for (const bruta of linhas.join("\n").split(/\n+/)) {
    const l = bruta.replace(/\s+/g, " ").trim();
    if (!l) continue;
    const partes = l.length <= 260 ? [l] : l.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú0-9"“(])/);
    for (let p of partes) {
      p = p.replace(/^[-•·▪●*\d.)\s]{1,4}(?=[A-Za-zÀ-ú])/, "").trim();
      if (p.length < 28 || p.split(" ").length < 4) continue;
      if (/^(https?:|www\.|página \d+|pag\. ?\d+)/i.test(p)) continue;
      const k = semAcento(p).toLowerCase();
      if (vistos.has(k)) continue;
      vistos.add(k);
      out.push(corta(p));
    }
  }
  return out;
}

function contar(re, texto) {
  re.lastIndex = 0;
  const m = texto.match(re);
  return m ? m.length : 0;
}

const sp = (k) => k.replace(/\b(DA|DE|DO|DAS|DOS|E)\b/g, " ").replace(/\s+/g, " ").trim();
function estudantesCitados(frases, alunos) {
  if (!alunos?.length) return [];
  const chaves = frases.map((f) => " " + sp(chaveNome(f)) + " ");
  const todo = chaves.join("|");
  const pares = new Map();
  const nomes = alunos.map((a) => {
    const t = sp(chaveNome(a.nome)).split(" ").filter(Boolean);
    const par = t.length >= 2 ? `${t[0]} ${t[t.length - 1]}` : null;
    if (par) pares.set(par, (pares.get(par) || 0) + 1);
    return { a, cheio: t.length >= 2 ? " " + t.join(" ") + " " : null, par };
  });
  const achados = [];
  for (const { a, cheio, par } of nomes) {
    let alvo = null;
    if (cheio && todo.includes(cheio)) alvo = cheio;
    else if (par && pares.get(par) === 1 && par.split(" ")[0].length > 2 && todo.includes(" " + par + " ")) alvo = " " + par + " ";
    if (!alvo) continue;
    const i = chaves.findIndex((k) => k.includes(alvo));
    achados.push({ id: a.id, nome: a.nome, turma: a.turma, trecho: i >= 0 ? corta(frases[i], 200) : "" });
    if (achados.length >= 60) break;
  }
  return achados;
}

const PARADAS = new Set(("a o as os um uma uns umas de da do das dos em na no nas nos por para com sem sob sobre entre ate apos ao aos a as e ou mas que se como mais menos muito muita muitos muitas ja nao sim ser sao foi era sera estao esta estar ter tem tinha havia haver ha seu sua seus suas dele dela deles delas isso isto esse essa esses essas este estas aquele aquela quando onde qual quais quem cada todo toda todos todas outro outra outros outras mesmo mesma tambem so apenas pode podem deve devem forma parte partes aqui ali entao porque pois assim durante podera ainda sendo ser feito fazer fez foram sera serao pelo pela pelos pelas num numa nesta neste nessa nesse dessa desse desta deste cujo cuja alem ate desde contra segundo conforme etc ex um dois tres").split(" "));
const ACAO = /\b(deve|devem|devera|deverao|precisa|precisam|e necessario|sera necessario|propoe|propomos|propor|definir|definiu|registrar|registrem|organizar|realizar|planejar|elaborar|garantir|acompanhar|promover|aplicar|utilizar|implementar|criar|ficou|combinad\w*|encaminh\w*|providenci\w*|prazo|ate o dia|responsavel)\b/;

const palavrasChave = (frases) => {
  const cont = new Map();
  for (const f of frases) {
    for (const w of new Set(semAcento(f).toLowerCase().match(/[a-z]{5,}/g) || [])) {
      if (PARADAS.has(w)) continue;
      cont.set(w, (cont.get(w) || 0) + 1);
    }
  }
  return cont;
};

const parecePedaco = (f) => {
  const t = f.split(" ");
  const caps = t.filter((x) => /^[A-ZÀ-Ú]/.test(x)).length;
  const nums = t.filter((x) => /^[\d.,%/-]+$/.test(x)).length;
  return nums / t.length > 0.3 || t.length < 6 || (t.length >= 4 && caps / t.length > 0.6) || /^[a-zà-ú]/.test(f) && t.length < 9;
};

// Sínteses do documento inteiro: resumo, palavras-chave, ações combinadas e números.
export function insightsDoTexto(frases) {
  const cont = palavrasChave(frases);
  const pesoPalavra = (w) => (cont.get(w) || 0);
  const pontuadas = frases.map((f, ordem) => {
    const ws = [...new Set(semAcento(f).toLowerCase().match(/[a-z]{5,}/g) || [])].filter((w) => !PARADAS.has(w));
    const soma = ws.reduce((a, w) => a + Math.min(pesoPalavra(w), 8), 0);
    let nota = ws.length ? soma / Math.sqrt(ws.length + 3) : 0;
    if (parecePedaco(f)) nota *= 0.2;
    if (f.length > 200) nota *= 0.8;
    return { f, ordem, nota };
  });
  const resumo = [...pontuadas].filter((x) => x.nota > 0).sort((a, b) => b.nota - a.nota).slice(0, 6).sort((a, b) => a.ordem - b.ordem).map((x) => x.f);
  const chaves = [...cont.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const chavesN = chaves;
  const acoes = pontuadas.filter((x) => !parecePedaco(x.f) && ACAO.test(semAcento(x.f).toLowerCase())).sort((a, b) => b.nota - a.nota).slice(0, 4).sort((a, b) => a.ordem - b.ordem).map((x) => x.f);
  const numeros = frases.filter((f) => /\d+[,.]?\d*\s?%|\b\d{1,4}\s+(alunos|estudantes|turmas|faltas|aulas|professores|encontros|horas)\b/i.test(f) && !parecePedaco(f)).slice(0, 3);
  return { resumo, chaves: chaves.map(([w]) => w), chavesN, acoes, numeros };
}

// Resultado compacto, pronto para guardar.
export function analisarDocumento(nome, secoes, alunos = [], temasUsados = TEMAS) {
  const frases = frasesDoTexto(secoes);
  const palavras = secoes.reduce((s, x) => s + [...(x.linhas || []), ...(x.notas || [])].join(" ").split(/\s+/).length, 0);
  const porTema = new Map(temasUsados.map((t) => [t.id, []]));
  frases.forEach((f, ordem) => {
    const k = semAcento(f).toLowerCase();
    let melhor = null;
    let pontos = 0;
    for (const t of temasUsados) {
      const n = contar(t.re, k) * (t.id === "indicadores" ? 1 : 2);
      if (n > pontos) {
        pontos = n;
        melhor = t.id;
      }
    }
    if (melhor) porTema.get(melhor).push({ f, pontos, ordem });
  });
  const temas = temasUsados.map((t) => {
    const l = porTema.get(t.id);
    const top = [...l].sort((a, b) => b.pontos - a.pontos || a.ordem - b.ordem).slice(0, 3).sort((a, b) => a.ordem - b.ordem);
    return { id: t.id, titulo: t.titulo, total: l.length, frases: top.map((x) => x.f) };
  })
    .filter((t) => t.total > 0)
    .sort((a, b) => b.total - a.total);
  return {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    nome,
    em: new Date().toISOString().slice(0, 10),
    palavras,
    frases: frases.length,
    temas,
    ...insightsDoTexto(frases),
    citados: estudantesCitados(frases, alunos),
  };
}

export function resumoDoDocumento(d) {
  if (!d.temas.length) return "Não encontrei assuntos reconhecíveis neste texto. Confira se o arquivo traz o texto do conselho.";
  const top = d.temas.slice(0, 3).map((t) => t.titulo.toLowerCase());
  return `${d.frases} trecho(s) lido(s). Os assuntos que mais aparecem: ${top.join(", ")}.`;
}

// Junta os documentos guardados: assuntos somados (com a origem de cada frase) e estudantes citados.
export function consolidarDocumentos(docs = [], temasUsados = TEMAS) {
  const mapa = new Map();
  const citados = new Map();
  for (const d of docs) {
    for (const t of d.temas || []) {
      const x = mapa.get(t.id) || { id: t.id, titulo: t.titulo, total: 0, itens: [] };
      x.total += t.total;
      for (const f of t.frases) x.itens.push({ frase: f, doc: d.nome });
      mapa.set(t.id, x);
    }
    for (const c of d.citados || []) {
      const x = citados.get(c.id) || { ...c, docs: [] };
      x.docs.push(d.nome);
      if (!x.trecho && c.trecho) x.trecho = c.trecho;
      citados.set(c.id, x);
    }
  }
  const ordem = temasUsados.map((t) => t.id);
  const temas = [...mapa.values()].sort((a, b) => b.total - a.total || ordem.indexOf(a.id) - ordem.indexOf(b.id)).map((t) => ({ ...t, itens: t.itens.slice(0, 4) }));
  return { temas, citados: [...citados.values()] };
}
