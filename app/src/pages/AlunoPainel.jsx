import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, Save, Trash2, OctagonAlert, CircleCheck, Calculator } from "lucide-react";
import { Badge, BadgeFreq, BadgeNota, BadgeSituacao, Card, botao, inputCls, cx } from "../components/ui.jsx";
import EvolucaoAluno from "../components/EvolucaoAluno.jsx";
import { useRadar } from "../lib/store.jsx";
import { COMPONENTES, PERIODO_FINAL, componentesDaTurma, definirValor, inicioDe, fmt1, resumoAluno, rotuloPeriodo } from "../lib/domain.js";

function Projecao({ comp, notas, freq, criterios }) {
  const cor = COMPONENTES[comp].cor;
  const tomNota = { aprovado: "border-ok", reprovado: "border-danger", recuperacao: "border-[#d9b36a]", risco: "border-[#d9b36a]" }[notas.status] || "border-line";
  const falta = freq.status === "reprovado" || freq.status === "critica";
  return (
    <Card className={cx("border-l-8", tomNota)} style={{ borderLeftColor: undefined }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-xl font-bold">
          <span className="size-3 rounded-full" style={{ background: cor }} aria-hidden="true" />
          {COMPONENTES[comp].nome}
        </h3>
        <BadgeNota status={notas.status} />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
        <div className="rounded-xl bg-paper p-3"><dt className="text-xs font-semibold text-muted">{notas.restantes === 0 && notas.n > 0 ? "Média final" : "Média até agora"}</dt><dd className="font-display num text-2xl font-extrabold">{fmt1(notas.media)}</dd></div>
        <div className="rounded-xl bg-paper p-3"><dt className="text-xs font-semibold text-muted">Frequência</dt><dd className="font-display num text-2xl font-extrabold">{freq.media === null ? "—" : `${fmt1(freq.media)}%`}</dd></div>
        <div className="rounded-xl bg-paper p-3"><dt className="text-xs font-semibold text-muted">% de faltas</dt><dd className="font-display num text-2xl font-extrabold">{freq.faltasPct === null || freq.faltasPct === undefined ? "—" : `${fmt1(freq.faltasPct)}%`}</dd></div>
        <div className="rounded-xl bg-paper p-3"><dt className="text-xs font-semibold text-muted">Faltas (aulas)</dt><dd className="font-display num text-2xl font-extrabold">{freq.faltasTotal ?? "—"}</dd></div>
      </dl>
      <div className="mt-4 space-y-3">
        <div>
          <p className="mb-1 text-xs font-bold tracking-wide text-muted uppercase">Projeção por nota</p>
          <p className="font-medium">{notas.texto}.</p>
          {notas.restantes > 0 && notas.n > 0 && (
            <p className="mt-1 text-sm text-muted">
              Resultado possível: de <span className="num font-semibold text-ink">{fmt1(notas.minFinal)}</span> (se zerar o restante) a <span className="num font-semibold text-ink">{fmt1(notas.maxFinal)}</span> (se tirar 10).
            </p>
          )}
        </div>
        <div className={cx("rounded-xl p-3", falta ? "bg-danger-soft" : freq.status === "atencao" ? "bg-warn-soft" : "bg-ok-soft")}>
          <p className="mb-1 text-xs font-bold tracking-wide text-ink uppercase">Reprovação por falta</p>
          <p className="flex flex-wrap items-center gap-2 font-medium text-ink">
            <BadgeFreq status={freq.status} /> {freq.texto}.
          </p>
          {freq.faltasTotal !== null && <p className="mt-1 text-sm text-ink">Limite do ano: <span className="num font-semibold">{freq.faltasPermitidas}</span> faltas · já registradas: <span className="num font-semibold">{freq.faltasTotal}</span>.</p>}
        </div>
      </div>
    </Card>
  );
}

function Lancamento({ aluno, criterios, salvarDados }) {
  const comps = componentesDaTurma(aluno.turma);
  const [dados, setDados] = useState(() => JSON.parse(JSON.stringify(aluno.dados || {})));
  const [salvo, setSalvo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const periodos = [...Array.from({ length: criterios.periodos }, (_, i) => i + 1), PERIODO_FINAL];

  useEffect(() => {
    setDados(JSON.parse(JSON.stringify(aluno.dados || {})));
  }, [aluno.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const alterar = (comp, tipo, p, txt) => {
    setSalvo(false);
    const v = txt === "" ? null : Number(txt.replace(",", "."));
    setDados((d) => definirValor(JSON.parse(JSON.stringify(d)), comp, tipo, p, Number.isFinite(v) ? v : null));
  };
  const val = (comp, tipo, p) => dados?.[comp]?.[tipo]?.[p] ?? "";

  async function salvar(e) {
    e.preventDefault();
    setSalvando(true);
    await salvarDados(aluno.id, dados);
    setSalvando(false);
    setSalvo(true);
  }

  return (
    <Card as="section" aria-labelledby="lanc">
      <h2 id="lanc" className="mb-1 flex items-center gap-2 text-xl font-bold"><Calculator className="size-5 text-signal" aria-hidden="true" /> Lançar ou corrigir valores</h2>
      <p className="mb-4 text-sm text-muted">Deixe em branco o que ainda não aconteceu — a projeção considera os períodos que faltam. Informe a frequência em % ou as faltas (convertemos para %).</p>
      <form onSubmit={salvar}>
        {comps.map((comp) => (
          <fieldset key={comp} className="mb-5 rounded-xl border border-line p-4">
            <legend className="px-2 font-bold" style={{ color: comp === "ia" ? "#9a4509" : comp === "robotica" ? "#0b6e6e" : COMPONENTES[comp].cor }}>{COMPONENTES[comp].nome}</legend>
            {inicioDe(aluno.turma, comp, criterios) > 1 && <p className="mb-2 text-sm text-muted">Este componente começou no {rotuloPeriodo(inicioDe(aluno.turma, comp, criterios), criterios)}, por isso só há {criterios.periodos - inicioDe(aluno.turma, comp, criterios) + 1} período(s) a lançar.</p>}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[30rem] text-sm">
                <thead>
                  <tr className="text-left text-xs font-bold text-muted uppercase">
                    <th scope="col" className="py-1 pr-2">Período</th>
                    <th scope="col" className="px-1">Nota (0–10)</th>
                    <th scope="col" className="px-1">Frequência (%)</th>
                    <th scope="col" className="px-1">Faltas</th>
                  </tr>
                </thead>
                <tbody>
                  {periodos.filter((p) => p === PERIODO_FINAL || p >= inicioDe(aluno.turma, comp, criterios)).map((p) => (
                    <tr key={p}>
                      <th scope="row" className={cx("py-1 pr-2 text-left font-semibold", p === PERIODO_FINAL && "text-signal")}>{rotuloPeriodo(p, criterios)}</th>
                      {[["notas", "Nota", 10, 0.1], ["freq", "Frequência", 100, 1], ["faltas", "Faltas", 200, 1]].map(([tipo, rot, max, passo]) => (
                        <td key={tipo} className="p-1">
                          <label className="sr-only" htmlFor={`${comp}-${tipo}-${p}`}>{rot} de {COMPONENTES[comp].curto} no {rotuloPeriodo(p, criterios)}</label>
                          <input id={`${comp}-${tipo}-${p}`} type="number" inputMode="decimal" min="0" max={max} step={passo} className={cx(inputCls, "px-2")} value={val(comp, tipo, p)} onChange={(e) => alterar(comp, tipo, p, e.target.value)} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </fieldset>
        ))}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={salvando} className={botao("sinal")}><Save className="size-5" aria-hidden="true" /> {salvando ? "Salvando…" : "Salvar lançamentos"}</button>
          {salvo && <p role="status" className="flex items-center gap-2 font-semibold text-ok"><CircleCheck className="size-5" aria-hidden="true" /> Salvo. Gráficos e projeções atualizados.</p>}
        </div>
      </form>
    </Card>
  );
}

export default function AlunoPainel() {
  const { id } = useParams();
  const nav = useNavigate();
  const { alunos, criterios, carregando, salvarDados, removerAluno } = useRadar();
  const aluno = alunos.find((a) => a.id === id);
  const r = useMemo(() => (aluno ? resumoAluno(aluno, criterios) : null), [aluno, criterios]);
  const [confirma, setConfirma] = useState(false);

  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando…</p>;
  if (!aluno)
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-lg">Aluno não encontrado.</p>
        <Link to="/alunos" className={botao("sinal")}><ArrowLeft className="size-5" aria-hidden="true" /> Voltar para os alunos</Link>
      </div>
    );
  const comps = componentesDaTurma(aluno.turma);
  return (
    <>
      <Link to={`/alunos?turma=${aluno.turma}`} className="mb-4 inline-flex min-h-11 items-center gap-2 font-semibold text-signal underline-offset-4 hover:underline">
        <ArrowLeft className="size-5" aria-hidden="true" /> Turma {aluno.turma}
      </Link>
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-bold tracking-[0.14em] text-signal uppercase">Painel do aluno · Turma {aluno.turma} · {comps.map((k) => COMPONENTES[k].curto).join(" + ")}</p>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{aluno.nome}</h1>
        </div>
        <div className="flex flex-wrap gap-2"><BadgeSituacao status={r.situacao} className="px-3 py-1.5 text-sm" /><BadgeFreq status={r.freqStatus} className="px-3 py-1.5 text-sm" /></div>
      </header>

      {r.resultadoFinal && (
        <section aria-labelledby="resfinal" className={cx("mb-6 rounded-xl border px-4 py-3", r.resultadoFinal.reprovado ? "border-danger bg-danger-soft text-danger" : r.resultadoFinal.tipo === "recuperacao" ? "border-line bg-warn-soft text-warn" : "border-ok bg-ok-soft text-ok")}>
          <h2 id="resfinal" className="text-lg font-extrabold">Resultado final: {r.resultadoFinal.rotulo}</h2>
          <ul className="mt-1 text-sm font-semibold">
            {r.resultadoFinal.comps.map((k) => (
              <li key={k}>{COMPONENTES[k].nome}: {[r.porComp[k].notas.final && r.porComp[k].notas.texto.replace("Resultado final: ", ""), r.porComp[k].freq.final && r.porComp[k].freq.texto.replace("Resultado final: ", "")].filter(Boolean).join(" · ")}</li>
            ))}
          </ul>
        </section>
      )}

      {(r.freqStatus === "reprovado" || r.freqStatus === "critica") && !r.resultadoFinal && (
        <p role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-danger bg-danger-soft px-4 py-3 font-semibold text-danger">
          <OctagonAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {r.freqStatus === "reprovado" ? "Este aluno está reprovado por falta." : "A frequência está abaixo do mínimo: risco de reprovação por falta."} Procure a família o quanto antes.
        </p>
      )}

      <section aria-labelledby="proj" className="mb-6">
        <h2 id="proj" className="mb-3 text-2xl font-bold">Destaques por componente</h2>
        <div className={cx("grid gap-4", comps.length > 1 && "lg:grid-cols-2")}>
          {comps.map((k) => <Projecao key={k} comp={k} notas={r.porComp[k].notas} freq={r.porComp[k].freq} criterios={criterios} />)}
        </div>
      </section>

      <section aria-labelledby="evol" className="mb-6">
        <h2 id="evol" className="mb-3 text-2xl font-bold">Evolução ao longo do ano</h2>
        <EvolucaoAluno aluno={aluno} criterios={criterios} />
      </section>

      <Lancamento aluno={aluno} criterios={criterios} salvarDados={salvarDados} key={aluno.id} />

      <div className="mt-8 border-t border-line pt-5">
        {!confirma ? (
          <button type="button" onClick={() => setConfirma(true)} className={botao("perigo")}><Trash2 className="size-5" aria-hidden="true" /> Remover este aluno</button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <p className="w-full font-semibold text-danger">Remover {aluno.nome}? Isso não pode ser desfeito.</p>
            <button type="button" className={botao("perigo")} onClick={async () => { await removerAluno(aluno.id); nav(`/alunos?turma=${aluno.turma}`); }}>Sim, remover</button>
            <button type="button" className={botao("claro")} onClick={() => setConfirma(false)}>Cancelar</button>
          </div>
        )}
      </div>
    </>
  );
}
