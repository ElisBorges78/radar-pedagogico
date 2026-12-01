import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, CircleCheck, CircleDashed, Circle, Minus, Maximize, Printer, X } from "lucide-react";
import { cx } from "./ui.jsx";
import { gerarInsights } from "../lib/insights.js";
import { COMPONENTES, fmt1, gerarAlertas, levantamento, resumoAluno, rotuloPeriodo, turmaInfo } from "../lib/domain.js";

const ESTADO = {
  completo: { cls: "bg-ok-soft text-ok", Icone: CircleCheck, txt: "Completo" },
  parcial: { cls: "bg-warn-soft text-warn", Icone: CircleDashed, txt: "Parcial" },
  vazio: { cls: "bg-neutral-soft text-muted", Icone: Circle, txt: "Pendente" },
  fora: { cls: "bg-white text-muted border border-dashed border-line", Icone: Minus, txt: "Não começou" },
};

const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const media = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);

function Chip({ x }) {
  const e = ESTADO[x.estado];
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap sm:text-sm", e.cls)}>
      <e.Icone className="size-3.5" aria-hidden="true" />
      {x.estado === "parcial" ? `${x.com}/${x.total}` : e.txt}
    </span>
  );
}

function Slide({ titulo, subtitulo, children, numero, total }) {
  return (
    <section className="slide flex min-h-full flex-col bg-paper text-ink print:min-h-0">
      <header className="bg-ink px-6 py-4 text-white sm:px-10 sm:py-5">
        {subtitulo && <p className="text-xs font-bold tracking-[0.14em] text-radar uppercase">{subtitulo}</p>}
        <h2 className="font-display text-2xl font-extrabold text-white sm:text-4xl">{titulo}</h2>
      </header>
      <div className="flex-1 px-6 py-6 sm:px-10 sm:py-8">{children}</div>
      <footer className="flex justify-between px-6 pb-4 text-sm text-muted sm:px-10">
        <span>Radar Pedagógico</span>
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

export default function ApresentacaoLevantamento({ alunos, criterios, modo, aoFechar }) {
  const [indice, setIndice] = useState(0);
  const caixa = useRef(null);
  const periodos = Array.from({ length: criterios.periodos }, (_, i) => i + 1);

  const dados = useMemo(() => {
    const lev = levantamento(alunos, criterios);
    const turmas = [...new Set(alunos.map((a) => a.turma))].filter((t) => turmaInfo(t)).sort();
    const porTurma = turmas.map((t) => {
      const lista = alunos.filter((a) => a.turma === t);
      const resumos = lista.map((a) => resumoAluno(a, criterios));
      const linhas = lev.linhas.filter((l) => l.turma === t);
      const medias = turmaInfo(t).componentes.map((comp) => ({
        comp,
        notas: periodos.map((p) => media(lista.map((a) => a.dados?.[comp]?.notas?.[p]).filter(isNum))),
        freq: periodos.map((p) => media(lista.map((a) => a.dados?.[comp]?.freq?.[p]).filter(isNum))),
      }));
      const celulas = linhas.flatMap((l) => l.periodos).filter((c) => c.estado !== "fora");
      return {
        t,
        total: lista.length,
        linhas,
        medias,
        pct: celulas.length ? Math.round((celulas.filter((c) => c.estado === "completo").length / celulas.length) * 100) : 0,
        mediaGeral: media(resumos.map((r) => r.mediaGeral).filter(isNum)),
        freqGeral: media(resumos.map((r) => r.freqGeral).filter(isNum)),
        aprovados: resumos.filter((r) => r.situacao === "aprovado").length,
        recup: resumos.filter((r) => r.situacao === "recuperacao").length,
        reprov: resumos.filter((r) => ["reprovado", "reprovado-falta"].includes(r.situacao)).length,
      };
    });
    const pendencias = [];
    for (const l of lev.linhas) {
      if (!turmas.includes(l.turma)) continue;
      const faltam = l.periodos.filter((x) => x.estado !== "completo" && x.estado !== "fora");
      if (faltam.length) {
        pendencias.push({
          chave: `${l.turma}-${l.comp}-${l.tipo}`,
          turma: l.turma,
          texto: `${COMPONENTES[l.comp].curto} · ${l.tipo === "notas" ? "Notas" : "Frequência"}`,
          periodos: faltam.map((x) => `${rotuloPeriodo(x.p, criterios, true)}${x.estado === "parcial" ? ` (${x.com}/${x.total})` : ""}`).join(", "),
        });
      }
    }
    return { lev, porTurma, pendencias, criticos: gerarAlertas(alunos, criterios).criticos };
  }, [alunos, criterios]); // eslint-disable-line react-hooks/exhaustive-deps

  const hoje = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
  const { lev, porTurma, pendencias, criticos } = dados;
  const leituras = useMemo(() => gerarInsights(alunos, criterios), [alunos, criterios]);

  const slides = [];
  slides.push({
    chave: "capa",
    subtitulo: hoje,
    titulo: "Levantamento dos diários",
    corpo: (
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <p className="font-display num text-7xl font-extrabold text-signal sm:text-9xl">{lev.pct}%</p>
          <p className="mt-2 text-xl font-semibold sm:text-2xl">{lev.pct === 100 ? "Levantamento completo" : "Levantamento em andamento"}</p>
          <p className="mt-1 text-lg text-muted">{lev.completas} de {lev.total} etapas completas · {lev.parciais} parciais</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Numero rotulo="Turmas com alunos" valor={porTurma.length} />
          <Numero rotulo="Alunos" valor={alunos.length} />
          <Numero rotulo="Pendências" valor={pendencias.length} tom={pendencias.length ? "text-warn" : "text-ok"} />
          <Numero rotulo="Casos urgentes" valor={criticos.length} tom={criticos.length ? "text-danger" : "text-ok"} />
        </div>
      </div>
    ),
  });
  slides.push({
    chave: "resumo",
    subtitulo: "Visão geral",
    titulo: "Andamento por turma",
    corpo: (
      <ul className="grid gap-3 sm:grid-cols-2">
        {porTurma.map((x) => (
          <li key={x.t} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-2xl font-extrabold">Turma {x.t}</span>
              <span className="num text-xl font-bold">{x.pct}%</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-neutral-soft"><div className="h-full rounded-full bg-signal" style={{ width: `${x.pct}%` }} /></div>
            <p className="mt-2 text-sm text-muted">{x.total} aluno(s) · média {fmt1(x.mediaGeral)} · frequência {x.freqGeral === null ? "—" : `${fmt1(x.freqGeral)}%`}</p>
          </li>
        ))}
      </ul>
    ),
  });
  for (const x of porTurma) {
    const info = turmaInfo(x.t);
    slides.push({
      chave: `turma-${x.t}`,
      subtitulo: `${info.serie}ª série · ${info.componentes.map((k) => COMPONENTES[k].nome).join(" e ")}`,
      titulo: `Turma ${x.t}`,
      corpo: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Numero rotulo="Alunos" valor={x.total} />
            <Numero rotulo="Média da turma" valor={fmt1(x.mediaGeral)} />
            <Numero rotulo="Aprovados" valor={x.aprovados} tom="text-ok" />
            <Numero rotulo="Recuperação" valor={x.recup} tom="text-warn" />
            <Numero rotulo="Reprovados" valor={x.reprov} tom="text-danger" />
          </div>
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Importação e médias da turma {x.t} por período</caption>
              <thead className="bg-neutral-soft text-xs font-bold tracking-wide text-ink uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3">Componente · dado</th>
                  {periodos.map((p) => <th key={p} scope="col" className="px-3 py-3">{rotuloPeriodo(p, criterios, true)}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {x.linhas.map((l) => {
                  const m = x.medias.find((z) => z.comp === l.comp);
                  const vals = l.tipo === "notas" ? m.notas : m.freq;
                  return (
                    <tr key={`${l.comp}-${l.tipo}`}>
                      <th scope="row" className="px-4 py-2.5 font-semibold">{COMPONENTES[l.comp].curto} · {l.tipo === "notas" ? "Notas" : "Frequência"}</th>
                      {l.periodos.map((c, i) => (
                        <td key={c.p} className="px-3 py-2">
                          <Chip x={c} />
                          {vals[i] !== null && <span className="num mt-1 block text-xs text-muted">média {fmt1(vals[i])}{l.tipo === "notas" ? "" : "%"}</span>}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ),
    });
  }
  if (leituras.length) {
    slides.push({
      chave: "leituras",
      subtitulo: "Leitura dos dados",
      titulo: "O que os números estão dizendo",
      corpo: (
        <ul className="grid gap-3 sm:grid-cols-2">
          {leituras.slice(0, 6).map((i) => (
            <li key={i.id} className="rounded-2xl border border-line bg-white p-4">
              <h3 className="text-lg font-bold">{i.titulo}</h3>
              <p className="mt-1 text-sm">{i.texto}</p>
            </li>
          ))}
        </ul>
      ),
    });
  }
  slides.push({
    chave: "pendencias",
    subtitulo: "O que falta",
    titulo: pendencias.length ? "Pendências de importação" : "Nenhuma pendência",
    corpo: pendencias.length ? (
      <ul className="grid gap-2 sm:grid-cols-2">
        {pendencias.map((p) => (
          <li key={p.chave} className="rounded-xl border border-[#d9b36a] bg-warn-soft px-4 py-3">
            <p className="font-bold">Turma {p.turma} · {p.texto}</p>
            <p className="text-sm">{p.periodos}</p>
          </li>
        ))}
      </ul>
    ) : (
      <p className="flex items-center gap-3 text-2xl font-semibold text-ok"><CircleCheck className="size-8" aria-hidden="true" /> Todas as notas e frequências de todas as turmas foram importadas.</p>
    ),
  });
  slides.push({
    chave: "atencao",
    subtitulo: "Próximas ações",
    titulo: criticos.length ? `${criticos.length} situação(ões) pedem ação urgente` : "Nenhum caso urgente",
    corpo: criticos.length ? (
      <>
        <ul className="grid gap-2 sm:grid-cols-2">
          {criticos.slice(0, 12).map((c, i) => (
            <li key={i} className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3">
              <p className="font-bold">{c.aluno.nome} <span className="font-normal">· Turma {c.aluno.turma}</span></p>
              <p className="text-sm text-danger">{c.texto}</p>
            </li>
          ))}
        </ul>
        {criticos.length > 12 && <p className="mt-3 text-muted">E mais {criticos.length - 12} caso(s) na Visão geral.</p>}
      </>
    ) : (
      <p className="flex items-center gap-3 text-2xl font-semibold text-ok"><CircleCheck className="size-8" aria-hidden="true" /> Nenhuma reprovação por falta ou por nota no momento.</p>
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
    <div
      ref={caixa}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Apresentação do levantamento dos diários"
      className="apresentacao fixed inset-0 z-50 flex flex-col bg-paper outline-hidden"
    >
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
            <Slide titulo={s.titulo} subtitulo={s.subtitulo} numero={i + 1} total={total}>{s.corpo}</Slide>
          </div>
        ))}
      </div>
      <p className="bg-ink px-4 py-2 text-center text-xs text-[#d5e0e5] print:hidden">Use as setas do teclado para avançar e voltar · Esc para sair</p>
    </div>,
    document.body,
  );
}
