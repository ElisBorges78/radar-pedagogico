import { TURMAS, analisarFreq, analisarNotas, componentesDaTurma, ehUrgente, fmt1, resumoAluno, rotuloPeriodo } from "./domain.js";

const num = (v) => typeof v === "number" && Number.isFinite(v);
const media = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);
const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

/**
 * Leituras automáticas em linguagem simples.
 * Cada insight: { id, tom: "ok"|"warn"|"danger"|"info", titulo, texto, to?, acao?, alunos? }
 */
export function gerarInsights(alunos, c) {
  if (!alunos.length) return [];
  const out = [];
  const resumos = alunos.map((a) => ({ a, r: resumoAluno(a, c) }));

  /* 1. Reprovação por falta com nota boa: o ponto mais mal compreendido */
  const soFalta = resumos.filter(({ r }) => ["reprovado", "critica"].includes(r.freqStatus) && r.notaStatus !== "reprovado" && r.mediaGeral !== null && r.mediaGeral >= c.media);
  if (soFalta.length) {
    out.push({
      id: "so-falta",
      tom: "danger",
      titulo: `${plural(soFalta.length, "aluno tem", "alunos têm")} nota boa, mas risco por falta`,
      texto: "A média está acima do mínimo, porém a frequência ficou abaixo do exigido. Neste caso a reprovação vem das faltas, não das notas — vale conversar com a família.",
      to: "/alunos?situacao=urgentes",
      acao: "Ver quem precisa de ação",
    });
  }

  /* 2. Queda de nota entre os dois últimos períodos lançados */
  const quedas = [];
  for (const { a } of resumos) {
    for (const comp of componentesDaTurma(a.turma)) {
      const arr = analisarNotas(a, comp, c).arr.filter(num);
      if (arr.length >= 2) {
        const dif = arr[arr.length - 1] - arr[arr.length - 2];
        if (dif <= -1.5) quedas.push({ a, comp, dif });
      }
    }
  }
  if (quedas.length) {
    const nomes = [...new Set(quedas.map((q) => q.a.nome.split(" ")[0]))].slice(0, 4).join(", ");
    out.push({
      id: "quedas",
      tom: "warn",
      titulo: `${plural(quedas.length, "queda forte de nota", "quedas fortes de nota")} no último período`,
      texto: `Alunos que perderam 1,5 ponto ou mais em relação ao período anterior (ex.: ${nomes}). Uma queda assim costuma indicar dificuldade recente — o melhor momento para ajudar.`,
      to: "/alunos?situacao=atencao",
      acao: "Ver alunos em atenção",
    });
  }

  /* 3. Melhora: alunos que subiram bastante */
  const subidas = [];
  for (const { a } of resumos) {
    for (const comp of componentesDaTurma(a.turma)) {
      const arr = analisarNotas(a, comp, c).arr.filter(num);
      if (arr.length >= 2 && arr[arr.length - 1] - arr[arr.length - 2] >= 1.5) subidas.push(a.id);
    }
  }
  const nSubiram = new Set(subidas).size;
  if (nSubiram) {
    out.push({
      id: "subidas",
      tom: "ok",
      titulo: `${plural(nSubiram, "aluno melhorou", "alunos melhoraram")} bastante`,
      texto: "Subiram 1,5 ponto ou mais no último período. Vale reconhecer o esforço — isso motiva a turma.",
      to: "/destaques",
      acao: "Ver destaques",
    });
  }

  /* 4. Turma com maior e menor média */
  const mediasTurma = TURMAS.map((t) => {
    const l = resumos.filter(({ a }) => a.turma === t.codigo).map(({ r }) => r.mediaGeral).filter(num);
    return { t, m: media(l), n: l.length };
  }).filter((x) => x.m !== null);
  if (mediasTurma.length >= 2) {
    const ord = [...mediasTurma].sort((x, y) => y.m - x.m);
    const melhor = ord[0];
    const pior = ord[ord.length - 1];
    if (melhor.m - pior.m >= 0.3) {
      out.push({
        id: "turmas",
        tom: "info",
        titulo: `Turma ${melhor.t.codigo} tem a melhor média; turma ${pior.t.codigo}, a menor`,
        texto: `${fmt1(melhor.m)} contra ${fmt1(pior.m)}. A diferença é de ${fmt1(melhor.m - pior.m)} ponto(s) — observe se há algo na rotina da turma que explique.`,
        to: `/alunos?turma=${pior.t.codigo}`,
        acao: `Abrir turma ${pior.t.codigo}`,
      });
    }
  }

  /* 5. Robótica x IA (só turmas que têm as duas) */
  const rob = [];
  const ia = [];
  for (const { a } of resumos) {
    if (!componentesDaTurma(a.turma).includes("robotica")) continue;
    const mr = analisarNotas(a, "robotica", c).media;
    const mi = analisarNotas(a, "ia", c).media;
    if (num(mr)) rob.push(mr);
    if (num(mi)) ia.push(mi);
  }
  if (rob.length >= 3 && ia.length >= 3) {
    const mr = media(rob);
    const mi = media(ia);
    if (Math.abs(mr - mi) >= 0.4) {
      const [forte, fraco, mf, mw] = mr > mi ? ["Robótica Educacional", "Inteligência Artificial", mr, mi] : ["Inteligência Artificial", "Robótica Educacional", mi, mr];
      out.push({
        id: "componentes",
        tom: "info",
        titulo: `Nas turmas 100 a 103, ${forte} vai melhor que ${fraco}`,
        texto: `Média ${fmt1(mf)} contra ${fmt1(mw)}. Se a diferença persistir, pode valer revisar o ritmo ou as atividades de ${fraco}.`,
        to: "/destaques",
        acao: "Ver destaques por componente",
      });
    }
  }

  /* 6. Período com menor frequência */
  const P = c.periodos;
  const porPeriodo = Array.from({ length: P }, (_, i) => {
    const vals = [];
    for (const { a } of resumos) for (const comp of componentesDaTurma(a.turma)) {
      const v = analisarFreq(a, comp, c).arr[i];
      if (num(v)) vals.push(v);
    }
    return { p: i + 1, m: media(vals), n: vals.length };
  }).filter((x) => x.m !== null && x.n >= 3);
  if (porPeriodo.length >= 2) {
    const pior = [...porPeriodo].sort((x, y) => x.m - y.m)[0];
    const melhor = [...porPeriodo].sort((x, y) => y.m - x.m)[0];
    if (melhor.m - pior.m >= 3) {
      out.push({
        id: "freq-periodo",
        tom: "warn",
        titulo: `A frequência foi mais baixa no ${rotuloPeriodo(pior.p, c)}`,
        texto: `Média de ${fmt1(pior.m)}% nesse período, contra ${fmt1(melhor.m)}% no ${rotuloPeriodo(melhor.p, c)}. Vale lembrar das datas e eventos que podem ter afetado as presenças.`,
      });
    }
  }

  /* 7. Em recuperação: ainda dá tempo */
  const recup = resumos.filter(({ r }) => r.situacao === "recuperacao" && !ehUrgente(r));
  if (recup.length) {
    out.push({
      id: "recuperacao",
      tom: "warn",
      titulo: `${plural(recup.length, "aluno está", "alunos estão")} em recuperação`,
      texto: "A média ficou abaixo do mínimo, mas ainda dentro da faixa de recuperação. É o grupo em que uma ação de reforço mais muda o resultado.",
      to: "/alunos?situacao=atencao",
      acao: "Ver quem está em atenção",
    });
  }

  /* 8. Panorama positivo */
  const emDia = resumos.filter(({ r }) => r.situacao === "aprovado" && !ehUrgente(r)).length;
  if (emDia) {
    const pct = Math.round((emDia / alunos.length) * 100);
    out.push({
      id: "em-dia",
      tom: "ok",
      titulo: `${pct}% dos alunos já estão com aprovação garantida`,
      texto: `${plural(emDia, "aluno", "alunos")} de ${alunos.length} com média projetada acima do mínimo em todos os componentes.`,
    });
  }

  /* 9. Cautela: dados incompletos */
  const incompletos = resumos.filter(({ r }) => r.situacao === "sem-dados").length;
  if (incompletos) {
    out.push({
      id: "sem-dados",
      tom: "info",
      titulo: `${plural(incompletos, "aluno ainda não tem", "alunos ainda não têm")} notas nem frequência`,
      texto: "As leituras acima só consideram quem já tem dados. Importe os PDFs que faltam para completar a análise.",
      to: "/levantamento",
      acao: "Ver o que falta",
    });
  }

  return out;
}

