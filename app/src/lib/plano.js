// Geração do cronograma de estudos e links de aulas gratuitas.

export const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const DIAS_SEMANA_LONGO = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export const pad = (n) => String(n).padStart(2, "0");
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseISO = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const isoHoje = () => toISO(new Date());
export const addDias = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export function fmtMin(min) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h}h` : `${h}h${pad(m)}`;
}

export function fmtDataCurta(iso) {
  return parseISO(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", "");
}

export function fmtDataLonga(iso) {
  return parseISO(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}

export function minutosTopico(t) {
  const len = (t.detalhe || t.titulo || "").length;
  return Math.max(45, Math.min(150, Math.round((45 + len / 8) / 5) * 5));
}

export const CONFIG_PADRAO = {
  horasPorDia: 2,
  dias: [1, 2, 3, 4, 5],
  dataProva: "",
  inicio: "",
  revisao: true,
  pular: [],
};

export function gerarCronograma(disciplinas, configEntrada) {
  const cfg = { ...CONFIG_PADRAO, ...(configEntrada || {}) };
  if (!cfg.inicio) cfg.inicio = isoHoje();
  const diasOk = cfg.dias && cfg.dias.length ? cfg.dias : CONFIG_PADRAO.dias;
  const capacidade = Math.max(30, Math.round(Number(cfg.horasPorDia) * 60));
  const pular = new Set(cfg.pular || []);

  // Fila intercalada: cada dia mistura matérias, na proporção do tamanho de cada uma.
  const filas = disciplinas
    .map((d, di) => ({
      di,
      usados: 0,
      itens: d.topicos
        .map((t, ti) => ({
          id: `${di}-${ti}`,
          tipo: "aula",
          di,
          ti,
          titulo: t.titulo,
          disciplina: d.nome,
          min: t.min || minutosTopico(t),
        }))
        .filter((i) => !pular.has(i.id)),
    }))
    .filter((f) => f.itens.length);

  const fila = [];
  for (;;) {
    let melhor = null;
    for (const f of filas) {
      if (f.usados >= f.itens.length) continue;
      const r = f.usados / f.itens.length;
      if (!melhor || r < melhor.r - 1e-9) melhor = { f, r };
    }
    if (!melhor) break;
    fila.push(melhor.f.itens[melhor.f.usados++]);
  }

  if (cfg.revisao && fila.length) {
    disciplinas.forEach((d, di) => {
      if (pular.has(`rev-${di}`)) return;
      if (!filas.some((f) => f.di === di)) return;
      const total = d.topicos.reduce((s, t) => s + (t.min || minutosTopico(t)), 0);
      const min = Math.max(30, Math.min(120, Math.round((total * 0.25) / 5) * 5));
      fila.push({ id: `rev-${di}`, tipo: "revisao", di, titulo: `Revisão geral: ${d.nome}`, disciplina: d.nome, min });
    });
    if (!pular.has("simulado")) {
      fila.push({ id: "simulado", tipo: "simulado", titulo: "Simulado completo e revisão dos erros", disciplina: "Todas as matérias", min: 180 });
    }
  }

  const dias = [];
  let cursor = parseISO(cfg.inicio);
  let atual = null;
  let usado = 0;
  const abrirDia = () => {
    let guarda = 0;
    while (!diasOk.includes(cursor.getDay()) && guarda++ < 8) cursor = addDias(cursor, 1);
    atual = { iso: toISO(cursor), sessoes: [] };
    dias.push(atual);
    usado = 0;
    cursor = addDias(cursor, 1);
  };
  for (const s of fila) {
    if (!atual) abrirDia();
    const folga = capacidade - usado;
    if (atual.sessoes.length > 0 && s.min > folga && folga < s.min * 0.5) abrirDia();
    atual.sessoes.push(s);
    usado += s.min;
  }

  const totalMin = fila.reduce((s, i) => s + i.min, 0);
  const fim = dias.length ? dias[dias.length - 1].iso : null;

  let alerta = null;
  if (cfg.dataProva && dias.length) {
    const prova = parseISO(cfg.dataProva);
    let disponiveis = 0;
    for (let d = parseISO(cfg.inicio); d < prova; d = addDias(d, 1)) {
      if (diasOk.includes(d.getDay())) disponiveis++;
    }
    if (disponiveis <= 0) alerta = { tipo: "passou" };
    else if (dias.length > disponiveis) {
      const h = Math.ceil(totalMin / disponiveis / 30) * 0.5;
      alerta = { tipo: "curto", horasNecessarias: h, diasDisponiveis: disponiveis };
    } else alerta = { tipo: "ok", folga: disponiveis - dias.length, diasDisponiveis: disponiveis };
  }

  return { dias, totalMin, fim, alerta, capacidade };
}

/* ------------------------------------------------------------------ */
/* Aulas gratuitas                                                     */
/* ------------------------------------------------------------------ */

const yt = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

const noSite = (dominio, q) => `https://www.google.com/search?q=${encodeURIComponent(`site:${dominio} ${q}`)}`;
export const GRAN = "https://www.grancursosonline.com.br/";
export const PCI = "https://www.pciconcursos.com.br/";
export const PCI_PROVAS = "https://www.pciconcursos.com.br/provas/";

export function linksAulas(disciplina, topico) {
  const base = `${topico} ${disciplina}`;
  return [
    { nome: "Vídeo-aulas grátis", url: yt(`aula ${base} concurso`), dica: "Aulas avulsas sobre este tópico no YouTube" },
    { nome: "Playlists completas", url: `${yt(`${base} concurso curso completo`)}&sp=EgIQAw%253D%253D`, dica: "Séries de aulas, para estudar o tema do começo ao fim" },
    { nome: "Resumo e revisão", url: yt(`${base} resumo revisão questões comentadas`), dica: "Revisão rápida e questões comentadas" },
    { nome: "Gran Cursos Online", url: noSite("grancursosonline.com.br", `${base} aula gratuita`), dica: "Aulas gratuitas e conteúdos do Gran sobre este tópico" },
    { nome: "PCI Concursos", url: noSite("pciconcursos.com.br", `${base}`), dica: "Apostilas, material e provas anteriores sobre este tópico" },
  ];
}

export function linksSimulado(titulo, banca) {
  const b = banca ? ` ${banca}` : "";
  return [
    { nome: "Provas anteriores no PCI Concursos", url: noSite("pciconcursos.com.br/provas", `${titulo}${b}`), dica: "Provas oficiais para baixar e resolver, de preferência da mesma banca" },
    { nome: "Todas as provas do PCI", url: PCI_PROVAS, dica: "Página de provas de concursos, com busca por banca e órgão" },
    { nome: "Aulas gratuitas do Gran Cursos", url: noSite("grancursosonline.com.br", `${titulo} aula gratuita`), dica: "Aulas e aulões gratuitos para estudar o que errar no simulado" },
    { nome: "Questões e simulados do Gran", url: noSite("grancursosonline.com.br", `simulado questões ${titulo}${b}`), dica: "Mais questões comentadas e simulados do Gran" },
  ];
}

export function fontesDaMateria(disciplina) {
  const n = disciplina.toLowerCase();
  const fontes = [
    { nome: "Curso completo no YouTube", url: yt(`${disciplina} concurso curso completo gratuito`) },
  ];
  if (/portugu|reda[çc]|l[ií]ngua/.test(n)) {
    fontes.push({ nome: "Prof. Noslen (Português)", url: yt(`Professor Noslen ${disciplina}`) });
  }
  if (/matem|racioc|estat|financ/.test(n)) {
    fontes.push({ nome: "Prof. Ferretto (Matemática)", url: yt(`Professor Ferretto ${disciplina}`) });
    fontes.push({ nome: "Khan Academy em português", url: "https://pt.khanacademy.org/math" });
  }
  if (/direito|legisla|const|penal|civil|tribut/.test(n)) {
    fontes.push({ nome: "Legislação oficial (Planalto)", url: "https://www.planalto.gov.br/ccivil_03/" });
  }
  if (/administra|[ée]tica|gest[ãa]o|licita|p[úu]blic|lgpd|servidor/.test(n)) {
    fontes.push({ nome: "Escola Virtual.Gov (cursos gratuitos)", url: "https://www.escolavirtual.gov.br/" });
  }
  fontes.push({ nome: "Aulas gratuitas do Gran Cursos Online", url: noSite("grancursosonline.com.br", `${disciplina} aula gratuita`) });
  fontes.push({ nome: "Material e provas no PCI Concursos", url: noSite("pciconcursos.com.br", disciplina) });
  fontes.push({ nome: "Aulas ao vivo e gravadas de cursinhos", url: yt(`${disciplina} aula gratuita aulão concurso`) });
  return fontes;
}

export function fmtDia(iso) {
  return parseISO(iso).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
}

/* ------------------------------------------------------------------ */
/* Exercícios e fixação                                                */
/* ------------------------------------------------------------------ */

const goog = (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`;

export const BANCAS = [
  "Cebraspe",
  "FGV",
  "FCC",
  "Vunesp",
  "IBFC",
  "Quadrix",
  "Instituto AOCP",
  "Cesgranrio",
  "Consulplan",
  "Idecan",
  "Fundatec",
  "IADES",
  "Instituto Access",
];

export function linksExercicios(disciplina, topico, banca) {
  const b = banca ? ` ${banca}` : "";
  return [
    {
      nome: "Questões para resolver",
      url: goog(`questões de concurso ${topico} ${disciplina}${b} site:qconcursos.com`),
      dica: "Banco de questões com gabarito e comentários",
    },
    {
      nome: "Provas anteriores",
      url: goog(`prova anterior${b} ${disciplina} gabarito filetype:pdf`),
      dica: banca ? `Provas completas da ${banca} em PDF` : "Provas completas em PDF para treinar",
    },
    {
      nome: "Questões comentadas em vídeo",
      url: yt(`questões comentadas ${topico} ${disciplina}${b}`),
      dica: "Um professor resolve e explica passo a passo",
    },
  ];
}

export function roteiroFixacao(topico, banca) {
  return [
    `Feche o material e explique “${topico}” em voz alta, em 2 minutos.`,
    `Resolva 10 questões${banca ? ` da ${banca}` : ""} sobre o tema, sem consultar.`,
    "Registre quantas acertou e anote no caderno de erros o que errou e por quê.",
    "Amanhã, refaça só as questões que errou.",
  ];
}

export function statEx(e) {
  const feitas = Number(e?.feitas) || 0;
  const acertos = Math.min(feitas, Number(e?.acertos) || 0);
  return { feitas, acertos, pct: feitas ? Math.round((acertos / feitas) * 100) : null };
}

export function nivelEx(pct) {
  if (pct === null || pct === undefined) return null;
  if (pct >= 80) return { rotulo: "Dominado", cls: "bg-green-soft" };
  if (pct >= 60) return { rotulo: "Quase lá", cls: "bg-marker" };
  return { rotulo: "Reforçar", cls: "bg-card border-red text-red" };
}

export function embedYoutube(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^(www|m)\./, "");
    const list = u.searchParams.get("list");
    const listOk = list && /^[\w-]+$/.test(list) ? list : null;
    let id = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else if (/^\/(embed|shorts|live)\//.test(u.pathname)) id = u.pathname.split("/")[2];
    } else return null;
    if (id && /^[\w-]{6,15}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}${listOk ? `?list=${listOk}` : ""}`;
    if (listOk) return `https://www.youtube-nocookie.com/embed/videoseries?list=${listOk}`;
  } catch {
    /* link inválido */
  }
  return null;
}

const icsEsc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const icsDia = (iso) => iso.replace(/-/g, "");
function icsDobra(linha) {
  const partes = [];
  let resto = linha;
  while (resto.length > 70) {
    partes.push(resto.slice(0, 70));
    resto = ` ${resto.slice(70)}`;
  }
  partes.push(resto);
  return partes.join("\r\n");
}

/** Arquivo de agenda (.ics) com um evento por dia de estudo, pronto para o celular ou o Google Agenda. */
export function gerarICS(crono, titulo, prog = {}, dataProva = "") {
  const carimbo = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const linhas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Gabarito//Plano de estudos//PT-BR", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${icsEsc(`Estudos: ${titulo}`)}`];
  for (const d of crono.dias) {
    const pend = d.sessoes.filter((s) => !prog[s.id]);
    if (!pend.length) continue;
    const min = pend.reduce((s, x) => s + x.min, 0);
    const fim = toISO(addDias(parseISO(d.iso), 1));
    linhas.push(
      "BEGIN:VEVENT",
      `UID:${d.iso}-${icsEsc(titulo).replace(/\W/g, "").slice(0, 20)}@gabarito`,
      `DTSTAMP:${carimbo}`,
      `DTSTART;VALUE=DATE:${icsDia(d.iso)}`,
      `DTEND;VALUE=DATE:${icsDia(fim)}`,
      `SUMMARY:${icsEsc(`Estudar ${fmtMin(min)} · ${pend.length} ${pend.length === 1 ? "sessão" : "sessões"}`)}`,
      `DESCRIPTION:${icsEsc(pend.map((s) => `• ${s.disciplina}: ${s.titulo} (${fmtMin(s.min)})`).join("\n"))}`,
      "END:VEVENT",
    );
  }
  if (dataProva) {
    linhas.push(
      "BEGIN:VEVENT",
      `UID:prova-${dataProva}@gabarito`,
      `DTSTAMP:${carimbo}`,
      `DTSTART;VALUE=DATE:${icsDia(dataProva)}`,
      `DTEND;VALUE=DATE:${icsDia(toISO(addDias(parseISO(dataProva), 1)))}`,
      `SUMMARY:${icsEsc(`Dia da prova: ${titulo}`)}`,
      "END:VEVENT",
    );
  }
  linhas.push("END:VCALENDAR");
  return linhas.map(icsDobra).join("\r\n");
}
