import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Maximize, Printer, X } from "lucide-react";
import { cx } from "./ui.jsx";
import { TURMAS, fmt1, rotuloPeriodo } from "../lib/domain.js";
import { INTERVENCOES, calcularTurma, configDaTurma, resumoSerie } from "../lib/conselho.js";
import { AREAS, CAUSAS, SERIES, areaInfo, areaPreenchida, dadosPeriodo, listaComponentesTexto, valorAbaixo } from "../lib/areas.js";
import { consolidar } from "../lib/gestao.js";
import { consolidarDocumentos } from "../lib/documentos.js";
import { dataBR, situacaoDoCitado } from "./DocumentosConselho.jsx";

const pct = (v) => (v === null || v === undefined ? "—" : `${fmt1(v)}%`);
const qtd = (v) => (v === null || v === undefined ? "—" : String(v));
const cheio = (s) => typeof s === "string" && s.trim() !== "";
const COR_STATUS = { Pendente: "bg-warn-soft text-warn", "Em andamento": "bg-signal-soft text-signal", Resolvido: "bg-ok-soft text-ok" };
const COR_RESULTADO = { Sim: "bg-ok-soft text-ok", Parcialmente: "bg-warn-soft text-warn", Não: "bg-danger-soft text-danger" };

function Etiqueta({ cor, children }) {
  return <span className={cx("inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap", cor)}>{children}</span>;
}

function Slide({ titulo, subtitulo, children, numero, total, rotulo }) {
  return (
    <section className="slide flex min-h-full flex-col bg-paper text-ink print:min-h-0">
      <header className="bg-ink px-6 py-4 text-white sm:px-10 sm:py-5">
        {subtitulo && <p className="text-xs font-bold tracking-[0.14em] text-radar uppercase">{subtitulo}</p>}
        <h2 className="font-display text-2xl font-extrabold text-white sm:text-4xl">{titulo}</h2>
      </header>
      <div className="flex-1 px-6 py-6 sm:px-10 sm:py-8">{children}</div>
      <footer className="flex justify-between px-6 pb-4 text-sm text-muted sm:px-10">
        <span>Conselho de Classe · {rotulo}</span>
        <span className="num">{numero} / {total}</span>
      </footer>
    </section>
  );
}

function Numero({ rotulo, valor, tom }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <p className="text-sm font-semibold text-muted">{rotulo}</p>
      <p className={cx("font-display num text-3xl font-extrabold sm:text-5xl", tom)}>{valor}</p>
    </div>
  );
}

function Tabela({ legenda, cols, children, minimo = "36rem" }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full border-collapse text-left text-sm" style={{ minWidth: minimo }}>
        <caption className="sr-only">{legenda}</caption>
        <thead className="bg-neutral-soft text-xs font-bold tracking-wide text-ink uppercase">
          <tr>{cols.map((c) => <th key={c} scope="col" className="px-3 py-3">{c}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

function Lista({ itens, vazio, formatar, max = 12 }) {
  if (!itens.length) return <p className="rounded-xl bg-ok-soft p-3 text-sm font-medium text-ok">{vazio}</p>;
  return (
    <>
      <ul className="divide-y divide-line rounded-xl border border-line bg-white text-sm">
        {itens.slice(0, max).map((l) => (
          <li key={l.aluno.id} className="flex items-center justify-between gap-3 px-3 py-1.5">
            <span className="min-w-0 flex-1 font-medium">{l.aluno.nome}</span>
            <span className="num shrink-0 font-bold">{formatar(l)}</span>
          </li>
        ))}
      </ul>
      {itens.length > max && <p className="mt-1 text-xs text-muted">E mais {itens.length - max} estudante(s) no relatório do Conselho de Classe.</p>}
    </>
  );
}

function Vazio({ children }) {
  return <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-lg text-muted">{children}</p>;
}

export function montarDados(alunos, criterios, base, p) {
  const turmas = TURMAS.map((t) => calcularTurma(alunos, t.codigo, p, criterios));
  const configs = Object.fromEntries(TURMAS.map((t) => [t.codigo, configDaTurma(base, t.codigo)]));
  const series = [...new Set(TURMAS.map((t) => t.serie))].map((serie) => {
    const calcs = turmas.filter((t) => t.serie === serie);
    return { serie, calcs, resumo: resumoSerie(calcs) };
  });
  const geral = resumoSerie(turmas);
  const tudo = consolidar(base);
  const ate = (l) => l.p <= p;
  const areas = AREAS.map((a) => {
    const d = dadosPeriodo(base, a.id, p);
    return { ...a, info: areaInfo(base, a.id), d, preenchida: areaPreenchida(base?.areas?.[a.id]?.periodos?.[p]) };
  });
  return {
    turmas,
    configs,
    series,
    geral,
    areas,
    status: base?.gestaoStatus || {},
    intervencoes: tudo.intervencoes.filter(ate),
    encaminhamentos: tudo.encaminhamentos.filter(ate),
    avaliacoes: tudo.avaliacoes.filter((l) => l.p === p),
    prioritarios: tudo.prioritarios.filter((l) => l.p === p),
    turmasComDados: turmas.filter((t) => t.temDados),
    documentos: base?.documentos || [],
    docsResumo: consolidarDocumentos(base?.documentos || []),
  };
}

export default function ApresentacaoConselho({ alunos, criterios, base, p, modo, aoFechar }) {
  const [indice, setIndice] = useState(0);
  const caixa = useRef(null);
  const rotulo = rotuloPeriodo(p, criterios);
  const ano = new Date().getFullYear();
  const D = useMemo(() => montarDados(alunos, criterios, base, p), [alunos, criterios, base, p]);
  const st = (chave) => D.status[chave] || "Pendente";
  const rot = (n) => rotuloPeriodo(n, criterios);

  const slides = [];
  const nIntTutores = new Set(D.turmasComDados.flatMap((t) => D.configs[t.turma].intervencoes)).size;
  const nPend = D.encaminhamentos.filter((l) => st(l.chave) === "Pendente").length;

  slides.push({
    chave: "capa",
    subtitulo: "Radar Pedagógico",
    titulo: `Conselho de Classe — ${rotulo} / ${ano}`,
    corpo: (
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <p className="font-display text-3xl font-extrabold text-signal sm:text-5xl">Instituto Estadual de Educação, Ciência e Tecnologia do Maranhão</p>
          <p className="mt-3 text-lg text-muted sm:text-xl">Resultados das turmas, ações dos tutores, acompanhamento por área e encaminhamentos à gestão pedagógica.</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Numero rotulo="Turmas com dados" valor={D.turmasComDados.length} />
          <Numero rotulo="% de rendimento" valor={pct(D.geral.rendimento)} />
          <Numero rotulo="Frequência média" valor={pct(D.geral.freq)} />
          <Numero rotulo="Encaminhamentos pendentes" valor={nPend} tom={nPend ? "text-warn" : "text-ok"} />
        </div>
      </div>
    ),
  });

  const colsSerie = ["Turma", "Curso", "% rendimento", "% frequência", "Média < 6 em Língua Portuguesa", "Média < 6 em Matemática", "% aprovados"];
  const linhaTotal = (r, rotuloT, span) => (
    <tr className="bg-paper font-bold">
      <th scope="row" className="px-3 py-2" colSpan={span}>{rotuloT}</th>
      <td className="num px-3 py-2">{pct(r.rendimento)}</td>
      <td className="num px-3 py-2">{pct(r.freq)}</td>
      <td className="num px-3 py-2">{qtd(r.lp)}</td>
      <td className="num px-3 py-2">{qtd(r.mat)}</td>
      <td className="num px-3 py-2">{pct(r.aprovados)}</td>
    </tr>
  );

  const comDados = D.series.filter((s) => s.resumo.nTurmas > 0);
  slides.push({
    chave: "panorama",
    subtitulo: `${rotulo} / ${ano}`,
    titulo: "Panorama geral",
    corpo: comDados.length ? (
      <div className="space-y-5">
        <Tabela legenda="Resultados por série e panorama geral" cols={["Série", "% rendimento", "% frequência", "Média < 6 em Língua Portuguesa", "Média < 6 em Matemática", "% aprovação"]}>
          {comDados.map((s) => (
            <tr key={s.serie}>
              <th scope="row" className="px-3 py-2 font-bold">{s.serie}ª série</th>
              <td className="num px-3 py-2">{pct(s.resumo.rendimento)}</td>
              <td className="num px-3 py-2">{pct(s.resumo.freq)}</td>
              <td className="num px-3 py-2">{qtd(s.resumo.lp)}</td>
              <td className="num px-3 py-2">{qtd(s.resumo.mat)}</td>
              <td className="num px-3 py-2">{pct(s.resumo.aprovados)}</td>
            </tr>
          ))}
          {linhaTotal(D.geral, "Panorama geral", 1)}
        </Tabela>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ["Estudante com maior rendimento", comDados.filter((s) => s.resumo.melhorAluno).map((s) => `${s.resumo.melhorAluno.melhor.aluno.nome} — ${fmt1(s.resumo.melhorAluno.melhor.media)} (turma ${s.resumo.melhorAluno.turma})`)],
            ["Série com maior aprovação", [...comDados].filter((s) => s.resumo.aprovados !== null).sort((a, b) => b.resumo.aprovados - a.resumo.aprovados).slice(0, 1).map((s) => `${s.serie}ª série (${pct(s.resumo.aprovados)})`)],
            ["Série com maior frequência", [...comDados].filter((s) => s.resumo.freq !== null).sort((a, b) => b.resumo.freq - a.resumo.freq).slice(0, 1).map((s) => `${s.serie}ª série (${pct(s.resumo.freq)})`)],
          ].map(([t, l]) => (
            <div key={t} className="rounded-2xl border border-line bg-white p-4">
              <h3 className="text-sm font-bold">{t}</h3>
              {l.length ? <ul className="mt-1 space-y-1 text-sm">{l.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-1 text-sm text-muted">Sem dados ainda.</p>}
            </div>
          ))}
        </div>
      </div>
    ) : <Vazio>Ainda não há notas nem frequência neste período. Importe os PDFs para preencher este quadro.</Vazio>,
  });

  for (const s of comDados) {
    slides.push({
      chave: `serie-${s.serie}`,
      subtitulo: `${rotulo} / ${ano}`,
      titulo: `Resultados da ${s.serie}ª série`,
      corpo: (
        <Tabela legenda={`Resultados por turma da ${s.serie}ª série`} cols={colsSerie} minimo="42rem">
          {s.calcs.filter((t) => t.temDados).map((t) => (
            <tr key={t.turma}>
              <th scope="row" className="num px-3 py-2 font-bold">{t.turma}</th>
              <td className="px-3 py-2">{D.configs[t.turma].curso || "—"}</td>
              <td className="num px-3 py-2">{pct(t.rendimento)}</td>
              <td className="num px-3 py-2">{pct(t.freqMedia)}</td>
              <td className="num px-3 py-2">{qtd(t.lp)}</td>
              <td className="num px-3 py-2">{qtd(t.mat)}</td>
              <td className="num px-3 py-2">{pct(t.aprovados)}</td>
            </tr>
          ))}
          {linhaTotal(s.resumo, `Total da ${s.serie}ª série`, 2)}
        </Tabela>
      ),
    });
  }

  for (const t of D.turmasComDados) {
    const cfg = D.configs[t.turma];
    slides.push({
      chave: `turma-${t.turma}`,
      subtitulo: `${t.serie}ª série · ${rotulo}${cfg.curso ? ` · ${cfg.curso}` : ""}`,
      titulo: `Turma ${t.turma}`,
      corpo: (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Numero rotulo="% de rendimento" valor={pct(t.rendimento)} />
            <Numero rotulo="Frequência média" valor={pct(t.freqMedia)} />
            <Numero rotulo="% de aprovados" valor={pct(t.aprovados)} />
            <Numero rotulo="Estudantes" valor={Math.max(t.nNota, t.nFreq)} />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div>
              <h3 className="mb-2 font-bold">Abaixo da média (&lt; {fmt1(criterios.media)})</h3>
              <Lista itens={t.abaixoMedia} vazio="Nenhum estudante abaixo da média." formatar={(l) => fmt1(l.media)} />
            </div>
            <div>
              <h3 className="mb-2 font-bold">Abaixo da frequência (&lt; {criterios.freqMin}%)</h3>
              <Lista itens={t.abaixoFreq} vazio="Nenhum estudante abaixo da frequência." formatar={(l) => `${Math.round(l.freq)}%`} />
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <h3 className="mb-1 font-bold">Componentes com baixa frequência</h3>
                <p>{t.compsFreqBaixa.length ? t.compsFreqBaixa.map((x) => `${x.nome} (${Math.round(x.freqTurma)}%)`).join(", ") : "Nenhum."}</p>
              </div>
              <div>
                <h3 className="mb-1 font-bold">Componentes com menor rendimento</h3>
                <p>{t.compsRendBaixo.length ? t.compsRendBaixo.map((x) => `${x.nome} (${fmt1(x.mediaTurma)})`).join(", ") : "Nenhum."}</p>
              </div>
              <p className="rounded-xl bg-white p-3">Média &lt; {fmt1(criterios.media)} em Língua Portuguesa: <strong className="num">{t.lp === null ? "sem dados" : t.lp}</strong><br />Média &lt; {fmt1(criterios.media)} em Matemática: <strong className="num">{t.mat === null ? "sem dados" : t.mat}</strong></p>
            </div>
          </div>
          <div className="grid gap-4 border-t border-line pt-4 md:grid-cols-2">
            <div>
              <h3 className="mb-1 font-bold">Tutores(as) e intervenções</h3>
              {cfg.tutores && <p className="mb-1 text-sm text-muted">Tutores(as): {cfg.tutores}</p>}
              {cfg.intervencoes.length ? <ul className="list-disc space-y-0.5 pl-5 text-sm">{cfg.intervencoes.map((i) => <li key={i}>{i}</li>)}</ul> : <p className="text-sm text-muted">Nenhuma intervenção marcada.</p>}
            </div>
            {cfg.obs && <div><h3 className="mb-1 font-bold">Observações do conselho</h3><p className="whitespace-pre-line text-sm">{cfg.obs}</p></div>}
          </div>
        </div>
      ),
    });
  }

  // Ações dos tutores, por turma.
  slides.push({
    chave: "tutores",
    subtitulo: "Ações dos tutores",
    titulo: "Tutoria: quem acompanha cada turma",
    corpo: D.turmasComDados.length ? (
      <Tabela legenda="Curso, tutores e observações por turma" cols={["Turma", "Curso", "Tutores(as)", "Observações do conselho"]}>
        {D.turmasComDados.map((t) => (
          <tr key={t.turma} className="align-top">
            <th scope="row" className="num px-3 py-2 font-bold">{t.turma}</th>
            <td className="px-3 py-2">{D.configs[t.turma].curso || "—"}</td>
            <td className="px-3 py-2">{D.configs[t.turma].tutores || "—"}</td>
            <td className="px-3 py-2 whitespace-pre-line">{D.configs[t.turma].obs || "—"}</td>
          </tr>
        ))}
      </Tabela>
    ) : <Vazio>Sem turmas com dados neste período.</Vazio>,
  });
  const todasInt = [...INTERVENCOES, ...new Set(D.turmasComDados.flatMap((t) => D.configs[t.turma].intervencoes).filter((i) => !INTERVENCOES.includes(i)))];
  slides.push({
    chave: "int-tutores",
    subtitulo: "Ações dos tutores",
    titulo: "Intervenções previstas por turma",
    corpo: D.turmasComDados.length ? (
      <Tabela legenda="Intervenções e turmas que as adotam" cols={["Intervenção", "Turmas"]} minimo="30rem">
        {todasInt.map((i) => {
          const ts = D.turmasComDados.filter((t) => D.configs[t.turma].intervencoes.includes(i)).map((t) => t.turma);
          return (
            <tr key={i} className="align-top">
              <th scope="row" className="px-3 py-2 font-semibold">{i}</th>
              <td className="num px-3 py-2">{ts.length ? ts.join(", ") : "—"}</td>
            </tr>
          );
        })}
      </Tabela>
    ) : <Vazio>Sem turmas com dados neste período.</Vazio>,
  });

  // Áreas do conhecimento.
  slides.push({
    chave: "areas",
    subtitulo: "Acompanhamento por área",
    titulo: "Áreas, coordenação e professores",
    corpo: (
      <Tabela legenda="Áreas do conhecimento, coordenadores e professores" cols={["Área", "Coordenador(a)", "Professores(as)", "Acompanhamento do período"]} minimo="40rem">
        {D.areas.map((a) => (
          <tr key={a.id} className="align-top">
            <th scope="row" className="px-3 py-2 font-bold">{a.nome}</th>
            <td className="px-3 py-2">{a.info.coordenador || "—"}</td>
            <td className="px-3 py-2">{a.info.professores || "—"}</td>
            <td className="px-3 py-2"><Etiqueta cor={a.preenchida ? "bg-ok-soft text-ok" : "bg-neutral-soft text-muted"}>{a.preenchida ? "Preenchido" : "Ainda não preenchido"}</Etiqueta></td>
          </tr>
        ))}
      </Tabela>
    ),
  });

  for (const a of D.areas.filter((x) => x.preenchida)) {
    const comps = listaComponentesTexto(a.info.componentes);
    const somaSerie = (serie) => comps.reduce((s, c) => s + (valorAbaixo(a.d, serie, c, alunos, p, criterios) || 0), 0);
    const total = SERIES.reduce((s, sr) => s + somaSerie(sr), 0);
    slides.push({
      chave: `area-${a.id}-1`,
      subtitulo: `Acompanhamento por área · ${rotulo}`,
      titulo: `${a.nome}: estudantes abaixo da média`,
      corpo: (
        <div className="space-y-5">
          <Tabela legenda={`Estudantes abaixo da média em ${a.nome}`} cols={["Série", ...comps, "Total"]} minimo="28rem">
            {SERIES.map((sr) => (
              <tr key={sr}>
                <th scope="row" className="px-3 py-2 font-bold">{sr}ª série</th>
                {comps.map((c) => <td key={c} className="num px-3 py-2">{qtd(valorAbaixo(a.d, sr, c, alunos, p, criterios))}</td>)}
                <td className="num px-3 py-2 font-bold">{somaSerie(sr)}</td>
              </tr>
            ))}
            <tr className="bg-paper font-bold">
              <th scope="row" className="px-3 py-2">Total</th>
              {comps.map((c) => <td key={c} className="num px-3 py-2">{SERIES.reduce((s, sr) => s + (valorAbaixo(a.d, sr, c, alunos, p, criterios) || 0), 0)}</td>)}
              <td className="num px-3 py-2">{total}</td>
            </tr>
          </Tabela>
          <div className="grid gap-3 md:grid-cols-3">
            {SERIES.map((sr) => {
              const itens = CAUSAS.filter((c) => cheio(a.d.causas?.[sr]?.[c.id]));
              return (
                <div key={sr} className="rounded-2xl border border-line bg-white p-4">
                  <h3 className="mb-2 font-bold">Causas · {sr}ª série</h3>
                  {itens.length ? (
                    <dl className="space-y-2 text-sm">
                      {itens.map((c) => <div key={c.id}><dt className="font-semibold">{c.titulo}</dt><dd className="whitespace-pre-line text-muted">{a.d.causas[sr][c.id]}</dd></div>)}
                    </dl>
                  ) : <p className="text-sm text-muted">Nada registrado.</p>}
                </div>
              );
            })}
          </div>
        </div>
      ),
    });
    const pri = (a.d.prioritarios || []).filter((l) => cheio(l.nome));
    const intv = (a.d.intervencoes || []).filter((l) => cheio(l.acao) || cheio(l.objetivo));
    slides.push({
      chave: `area-${a.id}-2`,
      subtitulo: `Acompanhamento por área · ${rotulo}`,
      titulo: `${a.nome}: prioritários e intervenções`,
      corpo: (
        <div className="space-y-5">
          <div>
            <h3 className="mb-2 text-lg font-bold">Estudantes que exigem acompanhamento prioritário</h3>
            {pri.length ? (
              <Tabela legenda="Estudantes prioritários" cols={["Nome", "Turma", "Componente", "Situação identificada", "Encaminhamento"]} minimo="40rem">
                {pri.map((l, i) => (
                  <tr key={i} className="align-top"><th scope="row" className="px-3 py-2 font-semibold">{l.nome}</th><td className="num px-3 py-2">{l.turma || "—"}</td><td className="px-3 py-2">{l.componente || "—"}</td><td className="px-3 py-2">{l.situacao || "—"}</td><td className="px-3 py-2">{l.encaminhamento || "—"}</td></tr>
                ))}
              </Tabela>
            ) : <p className="text-muted">Nenhum estudante indicado.</p>}
          </div>
          <div>
            <h3 className="mb-2 text-lg font-bold">Propostas de intervenção da área</h3>
            {intv.length ? (
              <Tabela legenda="Intervenções propostas" cols={["Ação proposta", "Objetivo", "Público-alvo", "Responsável", "Prazo"]} minimo="40rem">
                {intv.map((l, i) => (
                  <tr key={i} className="align-top"><th scope="row" className="px-3 py-2 font-semibold">{l.acao || "—"}</th><td className="px-3 py-2">{l.objetivo || "—"}</td><td className="px-3 py-2">{l.publico || "—"}</td><td className="px-3 py-2">{l.responsavel || "—"}</td><td className="px-3 py-2">{l.prazo || "—"}</td></tr>
                ))}
              </Tabela>
            ) : <p className="text-muted">Nenhuma intervenção proposta.</p>}
          </div>
          {cheio(a.d.obs) && <div className="rounded-2xl border border-line bg-white p-4"><h3 className="mb-1 font-bold">Observações gerais da área</h3><p className="whitespace-pre-line text-sm">{a.d.obs}</p></div>}
        </div>
      ),
    });
  }

  // Gestão pedagógica.
  slides.push({
    chave: "gestao-int",
    subtitulo: "Gestão pedagógica",
    titulo: "Intervenções ao longo dos bimestres",
    corpo: D.intervencoes.length ? (
      <Tabela legenda="Intervenções de todas as áreas" cols={["Bimestre", "Área", "Ação proposta", "Objetivo", "Responsável", "Prazo", "Andamento"]} minimo="44rem">
        {D.intervencoes.map((l) => (
          <tr key={l.chave} className="align-top">
            <th scope="row" className="px-3 py-2 font-bold whitespace-nowrap">{rot(l.p)}</th>
            <td className="px-3 py-2">{l.areaNome}</td>
            <td className="px-3 py-2">{l.acao || "—"}</td>
            <td className="px-3 py-2">{l.objetivo || "—"}</td>
            <td className="px-3 py-2">{l.responsavel || "—"}</td>
            <td className="px-3 py-2">{l.prazo || "—"}</td>
            <td className="px-3 py-2"><Etiqueta cor={COR_STATUS[st(l.chave)]}>{st(l.chave)}</Etiqueta></td>
          </tr>
        ))}
      </Tabela>
    ) : <Vazio>Nenhuma intervenção registrada pelas áreas até este período.</Vazio>,
  });
  slides.push({
    chave: "gestao-aval",
    subtitulo: "Gestão pedagógica",
    titulo: "Avaliação do período anterior",
    corpo: D.avaliacoes.length ? (
      <Tabela legenda="Resultado das intervenções do período anterior" cols={["Área", "Intervenção realizada", "Houve resultado?", "Evidências observadas"]} minimo="38rem">
        {D.avaliacoes.map((l, i) => (
          <tr key={i} className="align-top">
            <th scope="row" className="px-3 py-2 font-bold">{l.areaNome}</th>
            <td className="px-3 py-2">{l.intervencao || "—"}</td>
            <td className="px-3 py-2">{l.resultado ? <Etiqueta cor={COR_RESULTADO[l.resultado] || "bg-neutral-soft text-muted"}>{l.resultado}</Etiqueta> : "—"}</td>
            <td className="px-3 py-2">{l.evidencias || "—"}</td>
          </tr>
        ))}
      </Tabela>
    ) : <Vazio>Nenhuma avaliação do período anterior foi registrada.</Vazio>,
  });
  slides.push({
    chave: "gestao-enc",
    subtitulo: "Gestão pedagógica",
    titulo: "Encaminhamentos para a gestão pedagógica",
    corpo: D.encaminhamentos.length ? (
      <Tabela legenda="Encaminhamentos das áreas para a gestão" cols={["Área", "Bimestre", "Necessidade identificada", "Turma/Série", "Encaminhamento solicitado", "Situação"]} minimo="44rem">
        {D.encaminhamentos.map((l) => (
          <tr key={l.chave} className="align-top">
            <th scope="row" className="px-3 py-2 font-bold">{l.areaNome}</th>
            <td className="px-3 py-2 whitespace-nowrap">{rot(l.p)}</td>
            <td className="px-3 py-2">{l.necessidade || "—"}</td>
            <td className="px-3 py-2">{l.turma || "—"}</td>
            <td className="px-3 py-2">{l.encaminhamento || "—"}</td>
            <td className="px-3 py-2"><Etiqueta cor={COR_STATUS[st(l.chave)]}>{st(l.chave)}</Etiqueta></td>
          </tr>
        ))}
      </Tabela>
    ) : <Vazio>Nenhum encaminhamento para a gestão foi registrado.</Vazio>,
  });

  // Documentos enviados (atas, relatórios, observações).
  if (D.documentos.length) {
    const { temas, citados } = D.docsResumo;
    slides.push({
      chave: "docs-lista",
      subtitulo: "Documentos do conselho",
      titulo: "O que foi trazido para o conselho",
      corpo: (
        <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h3 className="mb-2 text-lg font-bold">Documentos analisados ({D.documentos.length})</h3>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-white text-sm">
              {D.documentos.slice(-10).map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 px-3 py-2">
                  <span className="min-w-0 flex-1 truncate font-medium">{d.nome}</span>
                  <span className="shrink-0 text-muted">{dataBR(d.em)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-lg font-bold">Assuntos que mais aparecem</h3>
            {temas.length ? (
              <ol className="space-y-2">
                {temas.slice(0, 5).map((t, i) => (
                  <li key={t.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                    <span className="font-display num grid size-9 shrink-0 place-items-center rounded-full bg-ink text-lg font-extrabold text-radar">{i + 1}</span>
                    <span className="min-w-0 flex-1 text-lg font-bold">{t.titulo}</span>
                    <span className="num shrink-0 text-sm font-semibold text-muted">{t.total} trecho(s)</span>
                  </li>
                ))}
              </ol>
            ) : <Vazio>Não foram encontrados assuntos nos documentos enviados.</Vazio>}
            {citados.length > 0 && <p className="mt-3 text-sm font-semibold">{citados.length} estudante(s) citado(s) pelo nome nos documentos.</p>}
          </div>
        </div>
      ),
    });
    for (let i = 0; i < Math.min(temas.length, 9); i += 3) {
      const grupo = temas.slice(i, i + 3);
      slides.push({
        chave: `docs-temas-${i}`,
        subtitulo: "Documentos do conselho",
        titulo: i === 0 ? "O que os documentos apontam" : "O que os documentos apontam (continuação)",
        corpo: (
          <div className="grid gap-4 lg:grid-cols-3">
            {grupo.map((t) => (
              <div key={t.id} className="rounded-2xl border border-line bg-white p-4">
                <h3 className="mb-2 text-lg font-extrabold">{t.titulo}</h3>
                <ul className="space-y-2 text-sm">
                  {t.itens.slice(0, 3).map((x) => (
                    <li key={x.frase} className="border-l-4 border-radar pl-3">
                      {x.frase}
                      <span className="mt-0.5 block text-xs text-muted">{x.doc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ),
      });
    }
    for (let i = 0; i < citados.length; i += 8) {
      slides.push({
        chave: `docs-alunos-${i}`,
        subtitulo: "Documentos do conselho",
        titulo: i === 0 ? "Estudantes citados nos documentos" : "Estudantes citados (continuação)",
        corpo: (
          <Tabela legenda="Estudantes citados nos documentos e situação nos dados importados" cols={["Estudante", "Turma", "Nos dados", "O que o documento diz"]} minimo="40rem">
            {citados.slice(i, i + 8).map((c) => {
              const sit = situacaoDoCitado(c, alunos, criterios);
              return (
                <tr key={c.id} className="align-top">
                  <th scope="row" className="px-3 py-2 font-semibold">{c.nome}</th>
                  <td className="num px-3 py-2">{c.turma}</td>
                  <td className="px-3 py-2">{sit ? <Etiqueta cor={{ danger: "bg-danger-soft text-danger", warn: "bg-warn-soft text-warn", ok: "bg-ok-soft text-ok", neutral: "bg-neutral-soft text-muted" }[sit.tom]}>{sit.rotulo}</Etiqueta> : "—"}</td>
                  <td className="px-3 py-2">{c.trecho || "—"}</td>
                </tr>
              );
            })}
          </Tabela>
        ),
      });
    }
  }

  const contaStatus = (lista, s) => lista.filter((l) => st(l.chave) === s).length;
  slides.push({
    chave: "fecho",
    subtitulo: "Fechamento",
    titulo: "O que fica combinado",
    corpo: (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Numero rotulo="Tipos de intervenção dos tutores" valor={nIntTutores} />
          <Numero rotulo="Intervenções das áreas" valor={D.intervencoes.length} />
          <Numero rotulo="Estudantes prioritários" valor={D.prioritarios.length} />
          <Numero rotulo="Encaminhamentos à gestão" valor={D.encaminhamentos.length} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {["Pendente", "Em andamento", "Resolvido"].map((s) => (
            <div key={s} className="rounded-2xl border border-line bg-white p-4">
              <p className="text-sm font-semibold text-muted">{s}</p>
              <p className="font-display num text-3xl font-extrabold">{contaStatus(D.encaminhamentos, s) + contaStatus(D.intervencoes, s)}</p>
              <p className="text-sm text-muted">encaminhamentos e intervenções</p>
            </div>
          ))}
        </div>
      </div>
    ),
  });

  const total = slides.length;
  const imprimir = modo === "imprimir";

  useEffect(() => {
    document.body.classList.add("apresentando");
    const anterior = document.activeElement;
    caixa.current?.focus();
    return () => {
      document.body.classList.remove("apresentando");
      anterior?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (!imprimir) return undefined;
    const fim = () => aoFechar();
    window.addEventListener("afterprint", fim);
    const t = setTimeout(() => window.print(), 400);
    return () => {
      clearTimeout(t);
      window.removeEventListener("afterprint", fim);
    };
  }, [imprimir]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === "Escape") aoFechar();
      else if (["ArrowRight", "PageDown"].includes(e.key)) { e.preventDefault(); setIndice((i) => Math.min(i + 1, total - 1)); }
      else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); setIndice((i) => Math.max(i - 1, 0)); }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [total]); // eslint-disable-line react-hooks/exhaustive-deps

  async function telaCheia() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await caixa.current?.requestFullscreen();
    } catch {
      /* navegador não permite tela cheia aqui */
    }
  }

  const botaoBarra = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-radar/50 px-3 text-sm font-semibold text-white hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-40";

  return createPortal(
    <div ref={caixa} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Apresentação do Conselho de Classe" className="apresentacao fixed inset-0 z-50 flex flex-col bg-paper outline-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-ink px-4 py-2 print:hidden">
        <p className="font-display text-base font-bold text-white" aria-live="polite">Slide {indice + 1} de {total}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={botaoBarra} onClick={() => setIndice((i) => Math.max(i - 1, 0))} disabled={indice === 0}><ArrowLeft className="size-4" aria-hidden="true" /> Anterior</button>
          <button type="button" className={botaoBarra} onClick={() => setIndice((i) => Math.min(i + 1, total - 1))} disabled={indice === total - 1}>Próximo <ArrowRight className="size-4" aria-hidden="true" /></button>
          <button type="button" className={botaoBarra} onClick={telaCheia}><Maximize className="size-4" aria-hidden="true" /> Tela cheia</button>
          <button type="button" className={botaoBarra} onClick={() => window.print()}><Printer className="size-4" aria-hidden="true" /> Imprimir</button>
          <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-3 text-sm font-semibold text-ink" onClick={aoFechar}><X className="size-4" aria-hidden="true" /> Fechar</button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto print:overflow-visible">
        {slides.map((s, i) => (
          <div key={s.chave} className={cx("min-h-full", i !== indice && "hidden print:block", "print:break-after-page")}>
            <Slide titulo={s.titulo} subtitulo={s.subtitulo} numero={i + 1} total={total} rotulo={rotulo}>{s.corpo}</Slide>
          </div>
        ))}
      </div>
      <p className="bg-ink px-4 py-2 text-center text-xs text-[#d5e0e5] print:hidden">Use as setas do teclado para avançar e voltar · Esc para sair</p>
    </div>,
    document.body,
  );
}
