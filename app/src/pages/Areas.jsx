import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Printer, Save, CircleCheck, Plus, Trash2, Wand2, ClipboardPen, FileText, Info } from "lucide-react";
import EnviarDados from "../components/EnviarDados.jsx";
import { Card, PageHeader, Campo, botao, inputCls, cx } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { useAuth } from "../lib/auth.jsx";
import { TURMAS, rotuloPeriodo } from "../lib/domain.js";
import { AREAS, CAUSAS, ENCAMINHAMENTOS, SERIES, SITUACOES, areaInfo, contarAbaixo, dadosPeriodo, listaComponentesTexto, sugerirPrioritarios } from "../lib/areas.js";
import { periodoPadrao } from "../lib/conselho.js";

const COLS_PRIORITARIOS = [
  { id: "nome", rotulo: "Nome do estudante", tipo: "aluno" },
  { id: "turma", rotulo: "Turma", tipo: "turma" },
  { id: "componente", rotulo: "Componente" },
  { id: "situacao", rotulo: "Situação identificada", lista: SITUACOES },
  { id: "encaminhamento", rotulo: "Encaminhamento", lista: ENCAMINHAMENTOS },
];
const COLS_INTERVENCOES = [
  { id: "acao", rotulo: "Ação proposta" },
  { id: "objetivo", rotulo: "Objetivo" },
  { id: "publico", rotulo: "Público-alvo" },
  { id: "responsavel", rotulo: "Responsável" },
  { id: "prazo", rotulo: "Prazo" },
];
const COLS_AVALIACAO = [
  { id: "intervencao", rotulo: "Intervenção realizada no período anterior" },
  { id: "resultado", rotulo: "Houve resultado?", tipo: "resultado" },
  { id: "evidencias", rotulo: "Evidências observadas" },
];
const COLS_GESTAO = [
  { id: "necessidade", rotulo: "Necessidade identificada" },
  { id: "turma", rotulo: "Turma/Série" },
  { id: "encaminhamento", rotulo: "Encaminhamento solicitado" },
];
const RESULTADOS = ["Sim", "Parcialmente", "Não"];

function Secao({ n, titulo, children, ajuda }) {
  return (
    <section aria-labelledby={`sec-${n}`} className="print:break-inside-avoid">
      <h2 id={`sec-${n}`} className="mb-1 flex items-center gap-3 text-xl font-extrabold">
        <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-ink text-sm text-white" aria-hidden="true">{n}</span>
        <span><span className="sr-only">{n}. </span>{titulo}</span>
      </h2>
      {ajuda && <p className="mb-3 ml-11 text-sm text-muted">{ajuda}</p>}
      <div className={ajuda ? "" : "mt-3"}>{children}</div>
    </section>
  );
}

function Linhas({ id, cols, linhas, onChange, adicionar, alunos, vazio, extraAcoes }) {
  const set = (i, col, v) => onChange(linhas.map((l, j) => (j === i ? { ...l, [col]: v } : l)));
  const remover = (i) => onChange(linhas.filter((_, j) => j !== i));
  return (
    <div className="space-y-3">
      {linhas.length === 0 && <p className="rounded-xl bg-neutral-soft p-3 text-sm text-muted">{vazio}</p>}
      {linhas.map((l, i) => (
        <fieldset key={i} className="rounded-xl border border-line bg-white p-3 sm:p-4">
          <legend className="px-1 text-sm font-bold text-muted">Linha {i + 1}</legend>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cols.map((c) => {
              const fid = `${id}-${i}-${c.id}`;
              const listaId = c.lista ? `${id}-${c.id}-lista` : c.tipo === "turma" ? `${id}-turmas` : c.tipo === "aluno" ? `${id}-${i}-alunos` : undefined;
              return (
                <Campo key={c.id} id={fid} rotulo={c.rotulo}>
                  {c.tipo === "resultado" ? (
                    <select id={fid} className={inputCls} value={l[c.id] || ""} onChange={(e) => set(i, c.id, e.target.value)}>
                      <option value="">Escolha…</option>
                      {RESULTADOS.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  ) : (
                    <input id={fid} className={inputCls} list={listaId} value={l[c.id] || ""} onChange={(e) => set(i, c.id, e.target.value)} />
                  )}
                  {c.lista && <datalist id={listaId}>{c.lista.map((o) => <option key={o} value={o} />)}</datalist>}
                  {c.tipo === "aluno" && (
                    <datalist id={listaId}>
                      {alunos.filter((a) => !l.turma || a.turma === l.turma).map((a) => <option key={a.id} value={a.nome} />)}
                    </datalist>
                  )}
                </Campo>
              );
            })}
          </div>
          <button type="button" onClick={() => remover(i)} className={botao("claro", "mt-3")}><Trash2 className="size-5" aria-hidden="true" /> Remover a linha {i + 1}</button>
        </fieldset>
      ))}
      {cols.some((c) => c.tipo === "turma") && <datalist id={`${id}-turmas`}>{[...TURMAS.map((t) => t.codigo), "301", "302", "303"].map((t) => <option key={t} value={t} />)}</datalist>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onChange([...linhas, {}])} className={botao("claro")}><Plus className="size-5" aria-hidden="true" /> {adicionar}</button>
        {extraAcoes}
      </div>
    </div>
  );
}

function TabelaLeitura({ cols, linhas, legenda }) {
  const cheias = linhas.filter((l) => cols.some((c) => (l[c.id] || "").trim()));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
        <caption className="sr-only">{legenda}</caption>
        <thead>
          <tr className="border-b-2 border-ink text-xs">{cols.map((c) => <th key={c.id} scope="col" className="px-2 py-2 font-bold">{c.rotulo}</th>)}</tr>
        </thead>
        <tbody>
          {cheias.length === 0 && <tr><td colSpan={cols.length} className="px-2 py-3 text-muted">Nada registrado neste período.</td></tr>}
          {cheias.map((l, i) => (
            <tr key={i} className="border-b border-line align-top">
              {cols.map((c) => <td key={c.id} className="px-2 py-2">{l[c.id] || "—"}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Formulario({ area, p, base, alunos, criterios, rotulo, salvar }) {
  const nomeArea = AREAS.find((a) => a.id === area).nome;
  const [info, setInfo] = useState(() => areaInfo(base, area));
  const [d, setD] = useState(() => dadosPeriodo(base, area, p));
  const [modo, setModo] = useState("preencher");
  const [estado, setEstado] = useState("");
  const comps = useMemo(() => listaComponentesTexto(info.componentes), [info.componentes]);
  const mexe = (fn) => {
    setEstado("");
    fn();
  };
  const campo = (k, v) => mexe(() => setD((x) => ({ ...x, [k]: v })));

  const auto = (serie, comp) => contarAbaixo(alunos, comp, serie, p, criterios);
  const valorCelula = (serie, comp) => {
    const m = d.abaixo?.[serie]?.[comp];
    return m !== undefined ? m : auto(serie, comp) ?? "";
  };
  const num = (v) => (v === "" || v === undefined || v === null ? null : Number(v));
  const somaSerie = (serie) => comps.reduce((s, c) => s + (num(valorCelula(serie, c)) || 0), 0);
  const somaComp = (comp) => SERIES.reduce((s, sr) => s + (num(valorCelula(sr, comp)) || 0), 0);
  const total = SERIES.reduce((s, sr) => s + somaSerie(sr), 0);
  const algumAuto = comps.some((c) => SERIES.some((sr) => auto(sr, c) !== null));
  const celula = (serie, comp, v) => campo("abaixo", { ...d.abaixo, [serie]: { ...(d.abaixo?.[serie] || {}), [comp]: v } });
  function preencherAuto() {
    const novo = {};
    for (const sr of SERIES) {
      novo[sr] = { ...(d.abaixo?.[sr] || {}) };
      for (const c of comps) {
        const a = auto(sr, c);
        if (a !== null) novo[sr][c] = String(a);
      }
    }
    campo("abaixo", novo);
  }

  const sugestoes = useMemo(() => sugerirPrioritarios(alunos, comps, criterios), [alunos, comps, criterios]);
  const novas = sugestoes.filter((s) => !d.prioritarios.some((x) => x.nome === s.nome && x.componente === s.componente));
  const causa = (serie, id, v) => campo("causas", { ...d.causas, [serie]: { ...(d.causas?.[serie] || {}), [id]: v } });

  async function gravar() {
    setEstado("salvando");
    try {
      await salvar(area, p, info, d);
      setEstado("salvo");
    } catch {
      setEstado("erro");
    }
  }

  const barraSalvar = (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={gravar} disabled={estado === "salvando"} className={botao("sinal")}>
        <Save className="size-5" aria-hidden="true" /> {estado === "salvando" ? "Salvando…" : "Salvar acompanhamento"}
      </button>
      {estado === "salvo" && <p role="status" className="flex items-center gap-2 font-semibold text-ok"><CircleCheck className="size-5" aria-hidden="true" /> Salvo. Fica guardado para o próximo acesso.</p>}
      {estado === "erro" && <p role="alert" className="font-semibold text-danger">Não foi possível salvar agora. Tente de novo em instantes.</p>}
    </div>
  );

  return (
    <>
      <div className="nao-imprimir mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-line bg-white p-1" role="group" aria-label="Modo de exibição">
          {[["preencher", "Preencher", ClipboardPen], ["relatorio", "Ver relatório", FileText]].map(([v, t, Icon]) => (
            <button key={v} type="button" aria-pressed={modo === v} onClick={() => setModo(v)} className={cx("inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold", modo === v ? "bg-ink text-white" : "text-ink hover:bg-neutral-soft")}>
              <Icon className="size-4" aria-hidden="true" /> {t}
            </button>
          ))}
        </div>
        {modo === "relatorio" ? (
          <button type="button" onClick={() => window.print()} className={botao("sinal")}><Printer className="size-5" aria-hidden="true" /> Imprimir ou salvar em PDF</button>
        ) : barraSalvar}
      </div>

      {modo === "preencher" ? (
        <div className="space-y-10">
          <Secao n={1} titulo="Área, coordenação e professores">
            <Card>
              <div className="grid gap-4 md:grid-cols-3">
                <Campo id="ar-coord" rotulo="Coordenador(a) da área"><input id="ar-coord" className={inputCls} value={info.coordenador} onChange={(e) => mexe(() => setInfo({ ...info, coordenador: e.target.value }))} /></Campo>
                <Campo id="ar-prof" rotulo="Professores(as)" dica="Separe os nomes por vírgula."><input id="ar-prof" className={inputCls} value={info.professores} onChange={(e) => mexe(() => setInfo({ ...info, professores: e.target.value }))} /></Campo>
                <Campo id="ar-comp" rotulo="Componentes da área" dica="Separe por vírgula. Eles viram as colunas da tabela 2."><input id="ar-comp" className={inputCls} value={info.componentes} onChange={(e) => mexe(() => setInfo({ ...info, componentes: e.target.value }))} /></Campo>
              </div>
            </Card>
          </Secao>

          <Secao n={2} titulo="Monitoramento quantitativo — estudantes abaixo da média" ajuda={`Quantos estudantes ficaram com nota abaixo de ${criterios.media.toString().replace(".", ",")} em cada componente, por série, no ${rotulo.toLowerCase()}.`}>
            <Card>
              {comps.length === 0 ? <p className="text-muted">Informe os componentes da área na seção 1.</p> : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
                      <caption className="sr-only">Estudantes abaixo da média por série e componente</caption>
                      <thead>
                        <tr className="border-b-2 border-ink text-xs">
                          <th scope="col" className="px-2 py-2 font-bold">Série</th>
                          {comps.map((c) => <th key={c} scope="col" className="px-2 py-2 font-bold">{c}</th>)}
                          <th scope="col" className="px-2 py-2 font-bold">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {SERIES.map((sr) => (
                          <tr key={sr} className="border-b border-line">
                            <th scope="row" className="px-2 py-2 font-bold whitespace-nowrap">{sr}ª série</th>
                            {comps.map((c) => (
                              <td key={c} className="px-2 py-1.5">
                                <label className="sr-only" htmlFor={`q-${sr}-${c}`}>{sr}ª série, {c}</label>
                                <input id={`q-${sr}-${c}`} type="number" min="0" inputMode="numeric" className={cx(inputCls, "num w-20 px-2")} value={valorCelula(sr, c)} onChange={(e) => celula(sr, c, e.target.value)} />
                                {d.abaixo?.[sr]?.[c] === undefined && auto(sr, c) !== null && <span className="mt-0.5 block text-xs text-muted">do sistema</span>}
                              </td>
                            ))}
                            <td className="num px-2 py-2 font-bold">{somaSerie(sr)}</td>
                          </tr>
                        ))}
                        <tr className="bg-paper font-bold">
                          <th scope="row" className="px-2 py-2">Total geral da área</th>
                          {comps.map((c) => <td key={c} className="num px-2 py-2">{somaComp(c)}</td>)}
                          <td className="num px-2 py-2">{total}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  {algumAuto ? (
                    <button type="button" onClick={preencherAuto} className={botao("claro", "mt-4")}><Wand2 className="size-5" aria-hidden="true" /> Preencher com as notas já importadas</button>
                  ) : (
                    <p className="mt-3 flex items-start gap-2 text-sm text-muted"><Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> Os componentes importados em <Link to="/componentes" className="font-semibold text-signal underline">Outros componentes</Link> são contados sozinhos. Os demais você digita.</p>
                  )}
                </>
              )}
            </Card>
          </Secao>

          <Secao n={3} titulo="Monitoramento qualitativo — principais causas" ajuda="Registre os padrões da área em cada série, sem listar nomes. Toque em um exemplo para usá-lo como ponto de partida.">
            <div className="space-y-4">
              {SERIES.map((sr) => (
                <fieldset key={sr} className="rounded-2xl border border-line bg-white p-4">
                  <legend className="px-1 text-lg font-bold">{sr}ª série</legend>
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {CAUSAS.map((c) => {
                      const id = `ca-${sr}-${c.id}`;
                      const atual = d.causas?.[sr]?.[c.id] || "";
                      return (
                        <div key={c.id}>
                          <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{c.titulo}</label>
                          <textarea id={id} rows={3} className={inputCls} value={atual} onChange={(e) => causa(sr, c.id, e.target.value)} />
                          <details className="mt-1">
                            <summary className="flex min-h-11 cursor-pointer items-center text-xs font-semibold text-signal">Exemplos para {c.titulo.toLowerCase()}</summary>
                            <p className="mb-1 text-xs text-muted">{c.ajuda}</p>
                            <ul className="flex flex-wrap gap-1.5">
                              {c.exemplos.map((ex) => (
                                <li key={ex}><button type="button" onClick={() => causa(sr, c.id, atual ? `${atual.trim()}; ${ex.toLowerCase()}` : ex)} className="min-h-9 rounded-full border border-line bg-paper px-3 text-xs hover:bg-neutral-soft">{ex}</button></li>
                              ))}
                            </ul>
                          </details>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>
          </Secao>

          <Secao n={4} titulo="Estudantes que exigem acompanhamento prioritário" ajuda="Só os casos de maior risco: baixo desempenho recorrente, frequência crítica, não entrega sistemática, dificuldade comportamental ou emocional, risco de reprovação. Quem entra aqui precisa de uma ação concreta.">
            <Linhas
              id="pr" cols={COLS_PRIORITARIOS} linhas={d.prioritarios} alunos={alunos}
              onChange={(v) => campo("prioritarios", v)} adicionar="Adicionar estudante"
              vazio="Nenhum estudante prioritário registrado. Escolha poucos nomes, com evidências."
              extraAcoes={novas.length > 0 && (
                <button type="button" onClick={() => campo("prioritarios", [...d.prioritarios, ...novas.slice(0, 10)])} className={botao("claro")}>
                  <Wand2 className="size-5" aria-hidden="true" /> Sugerir pelos dados importados ({Math.min(novas.length, 10)} de {novas.length})
                </button>
              )}
            />
          </Secao>

          <Secao n={5} titulo="Propostas de intervenções pedagógicas da área">
            <Linhas id="in" cols={COLS_INTERVENCOES} linhas={d.intervencoes} alunos={alunos} onChange={(v) => campo("intervencoes", v)} adicionar="Adicionar intervenção" vazio="Nenhuma intervenção proposta ainda." />
          </Secao>

          <Secao n={6} titulo="Avaliação do período anterior" ajuda="Importante para o ano todo: o que foi feito e se funcionou.">
            <Linhas id="av" cols={COLS_AVALIACAO} linhas={d.avaliacao} alunos={alunos} onChange={(v) => campo("avaliacao", v)} adicionar="Adicionar avaliação" vazio="Nenhuma avaliação registrada." />
          </Secao>

          <Secao n={7} titulo="Encaminhamentos para a gestão pedagógica">
            <Linhas id="ge" cols={COLS_GESTAO} linhas={d.gestao} alunos={alunos} onChange={(v) => campo("gestao", v)} adicionar="Adicionar encaminhamento" vazio="Nenhum encaminhamento para a gestão." />
          </Secao>

          <Secao n={8} titulo="Observações gerais da área">
            <Campo id="ar-obs" rotulo="Observações da área">
              <textarea id="ar-obs" rows={5} className={inputCls} value={d.obs} onChange={(e) => campo("obs", e.target.value)} />
            </Campo>
          </Secao>
          <div className="border-t border-line pt-5">{barraSalvar}</div>
        </div>
      ) : (
        <article className="space-y-8" aria-label={`Relatório da área ${nomeArea}`}>
          <header className="border-b-2 border-ink pb-3">
            <p className="text-xs font-bold tracking-[0.14em] uppercase">Conselho de Classe · {rotulo} de {new Date().getFullYear()}</p>
            <p className="text-xs">Instituto Estadual de Educação, Ciência e Tecnologia do Maranhão</p>
            <h2 className="text-3xl font-extrabold">Acompanhamento da área — {nomeArea}</h2>
            <p className="mt-1 text-sm">Coordenação: {info.coordenador || "—"}</p>
            <p className="text-sm">Professores(as): {info.professores || "—"}</p>
          </header>
          <Secao n={2} titulo="Monitoramento quantitativo — estudantes abaixo da média">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">Estudantes abaixo da média por série e componente</caption>
                <thead><tr className="border-b-2 border-ink text-xs"><th scope="col" className="px-2 py-2">Série</th>{comps.map((c) => <th key={c} scope="col" className="px-2 py-2">{c}</th>)}<th scope="col" className="px-2 py-2">Total</th></tr></thead>
                <tbody>
                  {SERIES.map((sr) => (
                    <tr key={sr} className="border-b border-line"><th scope="row" className="px-2 py-2">{sr}ª série</th>{comps.map((c) => <td key={c} className="num px-2 py-2">{valorCelula(sr, c) === "" ? "—" : valorCelula(sr, c)}</td>)}<td className="num px-2 py-2 font-bold">{somaSerie(sr)}</td></tr>
                  ))}
                  <tr className="bg-paper font-bold"><th scope="row" className="px-2 py-2">Total geral da área</th>{comps.map((c) => <td key={c} className="num px-2 py-2">{somaComp(c)}</td>)}<td className="num px-2 py-2">{total}</td></tr>
                </tbody>
              </table>
            </div>
          </Secao>
          <Secao n={3} titulo="Monitoramento qualitativo — principais causas">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
                <caption className="sr-only">Principais causas por série</caption>
                <thead><tr className="border-b-2 border-ink text-xs"><th scope="col" className="px-2 py-2">Série</th>{CAUSAS.map((c) => <th key={c.id} scope="col" className="px-2 py-2">{c.titulo}</th>)}</tr></thead>
                <tbody>
                  {SERIES.map((sr) => (
                    <tr key={sr} className="border-b border-line align-top"><th scope="row" className="px-2 py-2 whitespace-nowrap">{sr}ª série</th>{CAUSAS.map((c) => <td key={c.id} className="px-2 py-2">{d.causas?.[sr]?.[c.id] || "—"}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Secao>
          <Secao n={4} titulo="Estudantes que exigem acompanhamento prioritário"><TabelaLeitura cols={COLS_PRIORITARIOS} linhas={d.prioritarios} legenda="Estudantes prioritários" /></Secao>
          <Secao n={5} titulo="Propostas de intervenções pedagógicas da área"><TabelaLeitura cols={COLS_INTERVENCOES} linhas={d.intervencoes} legenda="Intervenções propostas" /></Secao>
          <Secao n={6} titulo="Avaliação do período anterior"><TabelaLeitura cols={COLS_AVALIACAO} linhas={d.avaliacao} legenda="Avaliação do período anterior" /></Secao>
          <Secao n={7} titulo="Encaminhamentos para a gestão pedagógica"><TabelaLeitura cols={COLS_GESTAO} linhas={d.gestao} legenda="Encaminhamentos para a gestão" /></Secao>
          <Secao n={8} titulo="Observações gerais da área"><p className="whitespace-pre-line text-sm">{d.obs || "Nenhuma observação."}</p></Secao>
        </article>
      )}
    </>
  );
}

function QuadroAreas({ base, atual, aoEscolher, lista }) {
  return (
    <Card as="section" aria-labelledby="quadro-areas" className="nao-imprimir mb-6">
      <h2 id="quadro-areas" className="mb-1 text-lg font-bold">Áreas, coordenação e professores</h2>
      <p className="mb-3 text-sm text-muted">{lista.length < AREAS.length ? "Suas áreas." : "Visão de todas as áreas."} Os nomes vêm do item 1 de cada acompanhamento salvo.</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
          <caption className="sr-only">Áreas com coordenador(a) e professores(as)</caption>
          <thead><tr className="border-b-2 border-ink text-xs"><th scope="col" className="px-2 py-2">Área</th><th scope="col" className="px-2 py-2">Coordenador(a)</th><th scope="col" className="px-2 py-2">Professores(as)</th></tr></thead>
          <tbody>
            {lista.map((a) => {
              const i = areaInfo(base, a.id);
              return (
                <tr key={a.id} className={cx("border-b border-line align-top", a.id === atual && "bg-signal-soft")}>
                  <th scope="row" className="px-2 py-1 font-bold">
                    <button type="button" onClick={() => aoEscolher(a.id)} aria-current={a.id === atual ? "true" : undefined} className="min-h-11 text-left font-bold text-signal underline">{a.nome}</button>
                  </th>
                  <td className="px-2 py-2">{i.coordenador || "—"}</td>
                  <td className="px-2 py-2">{i.professores || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default function Areas() {
  const { alunos, criterios, criteriosBase, carregando, salvarCriterios } = useRadar();
  const { ehGestor, areasPermitidas } = useAuth();
  const lista = AREAS.filter((a) => areasPermitidas.includes(a.id));
  const [areaEsc, setArea] = useState(null);
  const area = lista.some((a) => a.id === areaEsc) ? areaEsc : lista[0]?.id;
  const [periodoEsc, setPeriodoEsc] = useState(null);
  const p = periodoEsc ?? periodoPadrao(alunos, criterios);
  const rotulo = rotuloPeriodo(p, criterios);

  async function salvar(id, periodo, info, dados) {
    const areas = criteriosBase.areas || {};
    const atual = areas[id] || {};
    await salvarCriterios({
      ...criteriosBase,
      areas: { ...areas, [id]: { info, periodos: { ...(atual.periodos || {}), [periodo]: dados } } },
    });
  }

  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando…</p>;
  if (!lista.length) {
    return (
      <>
        <PageHeader eyebrow="Acompanhar" titulo="Acompanhamento por área">Seu acesso ainda não tem nenhuma área.</PageHeader>
        <Card><p>Peça à gestão pedagógica para marcar as áreas que cabem a você. Depois disso, é só entrar de novo.</p></Card>
      </>
    );
  }
  return (
    <>
      <PageHeader eyebrow="Acompanhar" titulo="Acompanhamento por área">
        O instrumental do Conselho de Classe para cada área do conhecimento: estudantes abaixo da média, causas, casos prioritários, intervenções e encaminhamentos.
      </PageHeader>
      {ehGestor && <div className="mb-6">
        <EnviarDados id="ar-envio" ajuda="Envie os PDFs de notas e frequência dos componentes da área (por exemplo História, Geografia, Filosofia, Sociologia). Na tabela de estudantes abaixo da média, os números desses componentes passam a ser contados sozinhos, e a sugestão de estudantes prioritários também usa esses dados." />
      </div>}
      <Card className="nao-imprimir mb-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
          <Campo id="ar-area" rotulo="Área do conhecimento">
            <select id="ar-area" className={inputCls} value={area} onChange={(e) => setArea(e.target.value)}>
              {lista.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
            </select>
          </Campo>
          <Campo id="ar-periodo" rotulo="Período do conselho">
            <select id="ar-periodo" className={inputCls} value={p} onChange={(e) => setPeriodoEsc(Number(e.target.value))}>
              {Array.from({ length: criterios.periodos }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{rotuloPeriodo(n, criterios)}</option>)}
            </select>
          </Campo>
        </div>
        <p className="mt-3 text-sm text-muted">Cada área e cada período têm o seu próprio acompanhamento. Se trocar de área ou período antes de salvar, o que foi digitado se perde.</p>
      </Card>
      <QuadroAreas base={criteriosBase} atual={area} aoEscolher={setArea} lista={lista} />
      <Formulario key={`${area}-${p}`} area={area} p={p} base={criteriosBase} alunos={alunos} criterios={criterios} rotulo={rotulo} salvar={salvar} />
    </>
  );
}
