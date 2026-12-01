import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Printer, FileUp, Users, Pencil, Save, CircleCheck, UserRound, Trophy, CalendarCheck, Percent } from "lucide-react";
import EnviarDados from "../components/EnviarDados.jsx";
import { Card, PageHeader, Campo, Vazio, botao, inputCls, cx } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { TURMAS, fmt1, rotuloPeriodo } from "../lib/domain.js";
import { CONSELHO_PADRAO, INTERVENCOES, calcularTurma, configDaTurma, periodoPadrao, resumoSerie } from "../lib/conselho.js";

const pct = (v) => (v === null || v === undefined ? "—" : `${fmt1(v)}%`);
const qtd = (v) => (v === null || v === undefined ? "—" : String(v));
const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

function Indicador({ rotulo, valor, tom = "neutral" }) {
  const cor = { neutral: "bg-paper", ok: "bg-ok-soft", warn: "bg-warn-soft", danger: "bg-danger-soft" }[tom];
  return (
    <div className={cx("rounded-xl p-3 text-center", cor)}>
      <dt className="text-xs font-semibold text-muted">{rotulo}</dt>
      <dd className="font-display num text-2xl font-extrabold">{valor}</dd>
    </div>
  );
}

function ListaAlunos({ itens, vazio, formatar }) {
  if (!itens.length) return <p className="rounded-xl bg-ok-soft p-3 text-sm font-medium text-ok">{vazio}</p>;
  return (
    <ul className="divide-y divide-line rounded-xl border border-line text-sm">
      {itens.map((l) => (
        <li key={l.aluno.id} className="flex items-center justify-between gap-3 px-3 py-1.5">
          <Link to={`/alunos/${l.aluno.id}`} className="min-w-0 flex-1 truncate font-medium hover:underline">{l.aluno.nome}</Link>
          <span className="num shrink-0 font-bold">{formatar(l)}</span>
        </li>
      ))}
    </ul>
  );
}

function EditorTurma({ turma, cfg, onSalvar }) {
  const [f, setF] = useState(cfg);
  const [estado, setEstado] = useState("");
  const alternar = (item) => {
    setEstado("");
    setF((x) => ({ ...x, intervencoes: x.intervencoes.includes(item) ? x.intervencoes.filter((i) => i !== item) : [...x.intervencoes, item] }));
  };
  async function enviar(e) {
    e.preventDefault();
    setEstado("salvando");
    try {
      await onSalvar(turma, f);
      setEstado("salvo");
    } catch {
      setEstado("erro");
    }
  }
  return (
    <details className="mt-5 rounded-xl border border-line print:hidden">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-4 py-2 font-semibold text-signal"><Pencil className="size-4" aria-hidden="true" /> Editar curso, tutores e intervenções da turma {turma}</summary>
      <form onSubmit={enviar} className="grid gap-4 border-t border-line p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id={`curso-${turma}`} rotulo="Curso"><input id={`curso-${turma}`} className={inputCls} value={f.curso} onChange={(e) => { setEstado(""); setF({ ...f, curso: e.target.value }); }} /></Campo>
          <Campo id={`tut-${turma}`} rotulo="Tutores(as)"><input id={`tut-${turma}`} className={inputCls} value={f.tutores} onChange={(e) => { setEstado(""); setF({ ...f, tutores: e.target.value }); }} /></Campo>
        </div>
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Intervenções previstas</legend>
          <div className="grid gap-1 sm:grid-cols-2">
            {INTERVENCOES.map((item, i) => (
              <label key={item} htmlFor={`int-${turma}-${i}`} className="flex min-h-11 cursor-pointer items-start gap-2 py-2 text-sm">
                <input id={`int-${turma}-${i}`} type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#0b6e6e]" checked={f.intervencoes.includes(item)} onChange={() => alternar(item)} />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Campo id={`obs-${turma}`} rotulo="Observações do conselho" dica="Opcional. Aparece no relatório impresso.">
          <textarea id={`obs-${turma}`} rows={3} className={inputCls} value={f.obs} onChange={(e) => { setEstado(""); setF({ ...f, obs: e.target.value }); }} />
        </Campo>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={estado === "salvando"} className={botao("sinal")}><Save className="size-5" aria-hidden="true" /> {estado === "salvando" ? "Salvando…" : "Salvar turma"}</button>
          {estado === "salvo" && <p role="status" className="flex items-center gap-2 font-semibold text-ok"><CircleCheck className="size-5" aria-hidden="true" /> Salvo.</p>}
          {estado === "erro" && <p role="alert" className="font-semibold text-danger">Não foi possível salvar agora. Tente de novo.</p>}
        </div>
      </form>
    </details>
  );
}

function CartaoTurma({ t, cfg, c, rotulo, onSalvar }) {
  const tomRend = t.rendimento === null ? "neutral" : t.rendimento >= 90 ? "ok" : t.rendimento >= 75 ? "warn" : "danger";
  const tomFreq = t.freqMedia === null ? "neutral" : t.freqMedia >= c.freqMin ? "ok" : "danger";
  return (
    <Card as="section" aria-labelledby={`ct-${t.turma}`} className="break-before-page print:break-inside-avoid print:shadow-none">
      <header className="mb-4 border-b border-line pb-3">
        <p className="text-xs font-bold tracking-[0.14em] text-signal uppercase">{t.serie}ª série · {rotulo}</p>
        <h2 id={`ct-${t.turma}`} className="text-2xl font-extrabold">Turma {t.turma}{cfg.curso && <span className="font-semibold"> — {cfg.curso}</span>}</h2>
        {cfg.tutores && <p className="mt-1 flex items-center gap-2 text-sm text-muted"><UserRound className="size-4" aria-hidden="true" /> Tutores(as): {cfg.tutores}</p>}
      </header>
      {!t.temDados ? (
        <p className="rounded-xl bg-neutral-soft p-4 text-muted">Ainda não há notas nem frequência desta turma neste período. Importe os PDFs para preencher.</p>
      ) : (
        <>
          <dl className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Indicador rotulo="% de rendimento" valor={pct(t.rendimento)} tom={tomRend} />
            <Indicador rotulo="Frequência média" valor={pct(t.freqMedia)} tom={tomFreq} />
            <Indicador rotulo="% de aprovados" valor={pct(t.aprovados)} />
            <Indicador rotulo="Estudantes lidos" valor={`${Math.max(t.nNota, t.nFreq)}`} />
          </dl>
          <div className="grid gap-5 lg:grid-cols-3">
            <div>
              <h3 className="mb-2 font-bold">Abaixo da média no período (&lt; {fmt1(c.media)})</h3>
              <ListaAlunos itens={t.abaixoMedia} vazio="Nenhum estudante abaixo da média." formatar={(l) => fmt1(l.media)} />
            </div>
            <div>
              <h3 className="mb-2 font-bold">Abaixo da frequência no período (&lt; {c.freqMin}%)</h3>
              <ListaAlunos itens={t.abaixoFreq} vazio="Nenhum estudante abaixo da frequência mínima." formatar={(l) => `${Math.round(l.freq)}%`} />
            </div>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className="mb-1 font-bold">Componentes com baixa frequência</h3>
                {t.compsFreqBaixa.length ? <p>{t.compsFreqBaixa.map((s) => `${s.nome} (${Math.round(s.freqTurma)}%)`).join(", ")}</p> : <p className="text-muted">Nenhum componente abaixo da frequência mínima.</p>}
              </div>
              <div>
                <h3 className="mb-1 font-bold">Componentes com menor rendimento (média &lt; {fmt1(c.media)})</h3>
                {t.compsRendBaixo.length ? <p>{t.compsRendBaixo.map((s) => `${s.nome} (${fmt1(s.mediaTurma)})`).join(", ")}</p> : <p className="text-muted">Nenhum componente com média abaixo do mínimo.</p>}
              </div>
              <ul className="space-y-1 rounded-xl bg-paper p-3">
                <li>Estudantes com média &lt; {fmt1(c.media)} em Língua Portuguesa: <strong className="num">{t.lp === null ? "sem notas importadas" : t.lp}</strong></li>
                <li>Estudantes com média &lt; {fmt1(c.media)} em Matemática: <strong className="num">{t.mat === null ? "sem notas importadas" : t.mat}</strong></li>
              </ul>
            </div>
          </div>
        </>
      )}
      <div className="mt-5 grid gap-4 border-t border-line pt-4 md:grid-cols-2">
        <div>
          <h3 className="mb-2 font-bold">Intervenções</h3>
          {cfg.intervencoes.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{cfg.intervencoes.map((i) => <li key={i}>{i}</li>)}</ul> : <p className="text-sm text-muted">Nenhuma intervenção marcada.</p>}
        </div>
        {cfg.obs && (
          <div>
            <h3 className="mb-2 font-bold">Observações do conselho</h3>
            <p className="whitespace-pre-line text-sm">{cfg.obs}</p>
          </div>
        )}
      </div>
      <EditorTurma key={JSON.stringify(cfg)} turma={t.turma} cfg={cfg} onSalvar={onSalvar} />
    </Card>
  );
}

function Destaque({ icon: Icon, titulo, linhas }) {
  return (
    <div className="rounded-xl border border-line p-4">
      <h4 className="mb-2 flex items-center gap-2 text-sm font-bold"><Icon className="size-4 text-signal" aria-hidden="true" /> {titulo}</h4>
      {linhas.length ? <ul className="space-y-1 text-sm">{linhas.map((l) => <li key={l}>{l}</li>)}</ul> : <p className="text-sm text-muted">Sem dados ainda.</p>}
    </div>
  );
}

function ResumoSerie({ serie, calcs, resumo, c, rotulo, configs }) {
  return (
    <Card as="section" aria-labelledby={`rs-${serie}`} className="break-before-page print:shadow-none">
      <h2 id={`rs-${serie}`} className="mb-1 text-2xl font-extrabold">Resultados da {serie}ª série — {rotulo}</h2>
      <p className="mb-4 text-sm text-muted">Média das notas dos componentes no período, comparada com a média mínima de {fmt1(c.media)}.</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <caption className="sr-only">Resultados por turma da {serie}ª série</caption>
          <thead>
            <tr className="border-b-2 border-ink text-xs">
              {["Turma", "Curso", "% rendimento", "% frequência", "Média < 6 em Língua Portuguesa", "Média < 6 em Matemática", "% aprovados", "Menor rendimento"].map((h) => <th key={h} scope="col" className="px-2 py-2 font-bold">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {calcs.map((t) => (
              <tr key={t.turma} className="border-b border-line align-top">
                <th scope="row" className="num px-2 py-2 font-bold">{t.turma}</th>
                <td className="px-2 py-2">{configs[t.turma].curso || "—"}</td>
                <td className="num px-2 py-2">{pct(t.rendimento)}</td>
                <td className="num px-2 py-2">{pct(t.freqMedia)}</td>
                <td className="num px-2 py-2">{t.lp === null ? "—" : plural(t.lp, "estudante", "estudantes")}</td>
                <td className="num px-2 py-2">{t.mat === null ? "—" : plural(t.mat, "estudante", "estudantes")}</td>
                <td className="num px-2 py-2">{pct(t.aprovados)}</td>
                <td className="px-2 py-2">{t.compsRendBaixo.length ? t.compsRendBaixo.map((s) => s.nome).join(", ") : "—"}</td>
              </tr>
            ))}
            <tr className="bg-paper font-bold">
              <th scope="row" className="px-2 py-2" colSpan={2}>Total da {serie}ª série</th>
              <td className="num px-2 py-2">{pct(resumo.rendimento)}</td>
              <td className="num px-2 py-2">{pct(resumo.freq)}</td>
              <td className="num px-2 py-2">{resumo.lp === null ? "—" : plural(resumo.lp, "estudante", "estudantes")}</td>
              <td className="num px-2 py-2">{resumo.mat === null ? "—" : plural(resumo.mat, "estudante", "estudantes")}</td>
              <td className="num px-2 py-2">{pct(resumo.aprovados)}</td>
              <td className="px-2 py-2" />
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <Destaque icon={Trophy} titulo="Estudante com maior rendimento" linhas={calcs.filter((t) => t.melhor).sort((a, b) => b.melhor.media - a.melhor.media).slice(0, 4).map((t) => `${t.melhor.aluno.nome} — ${fmt1(t.melhor.media)} (turma ${t.turma})`)} />
        <Destaque icon={Percent} titulo="Turma destaque com maior aprovação" linhas={resumo.maiorAprov ? [`Turma ${resumo.maiorAprov.turma}${configs[resumo.maiorAprov.turma].curso ? ` — ${configs[resumo.maiorAprov.turma].curso}` : ""} (${pct(resumo.maiorAprov.aprovados)})`] : []} />
        <Destaque icon={CalendarCheck} titulo="Turma destaque com maior frequência" linhas={resumo.maiorFreq ? [`Turma ${resumo.maiorFreq.turma}${configs[resumo.maiorFreq.turma].curso ? ` — ${configs[resumo.maiorFreq.turma].curso}` : ""} (${pct(resumo.maiorFreq.freqMedia)})`] : []} />
      </div>
    </Card>
  );
}

function Panorama({ series, c, rotulo }) {
  const linhas = series.filter((s) => s.resumo.nTurmas > 0);
  const todos = resumoSerie(series.flatMap((s) => s.calcs));
  const melhores = linhas.filter((s) => s.resumo.melhorAluno);
  return (
    <Card as="section" aria-labelledby="panorama" className="break-before-page print:shadow-none">
      <h2 id="panorama" className="mb-4 text-2xl font-extrabold">Panorama geral — {rotulo}</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <caption className="sr-only">Resultados por série e panorama geral</caption>
          <thead>
            <tr className="border-b-2 border-ink text-xs">
              {["Série", "% rendimento", "% frequência", "Média < 6 em Língua Portuguesa", "Média < 6 em Matemática", "% aprovação"].map((h) => <th key={h} scope="col" className="px-2 py-2 font-bold">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {linhas.map((s) => (
              <tr key={s.serie} className="border-b border-line">
                <th scope="row" className="px-2 py-2 font-bold">{s.serie}ª série</th>
                <td className="num px-2 py-2">{pct(s.resumo.rendimento)}</td>
                <td className="num px-2 py-2">{pct(s.resumo.freq)}</td>
                <td className="num px-2 py-2">{s.resumo.lp === null ? "—" : plural(s.resumo.lp, "estudante", "estudantes")}</td>
                <td className="num px-2 py-2">{s.resumo.mat === null ? "—" : plural(s.resumo.mat, "estudante", "estudantes")}</td>
                <td className="num px-2 py-2">{pct(s.resumo.aprovados)}</td>
              </tr>
            ))}
            <tr className="bg-paper font-bold">
              <th scope="row" className="px-2 py-2">Panorama geral</th>
              <td className="num px-2 py-2">{pct(todos.rendimento)}</td>
              <td className="num px-2 py-2">{pct(todos.freq)}</td>
              <td className="num px-2 py-2">{todos.lp === null ? "—" : plural(todos.lp, "estudante", "estudantes")}</td>
              <td className="num px-2 py-2">{todos.mat === null ? "—" : plural(todos.mat, "estudante", "estudantes")}</td>
              <td className="num px-2 py-2">{pct(todos.aprovados)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <Destaque icon={Trophy} titulo="Estudante com maior rendimento" linhas={melhores.map((s) => `${s.resumo.melhorAluno.melhor.aluno.nome} — ${fmt1(s.resumo.melhorAluno.melhor.media)} (turma ${s.resumo.melhorAluno.turma}, ${s.serie}ª série)`)} />
        <Destaque icon={Percent} titulo="Série destaque com maior aprovação" linhas={[...linhas].filter((s) => s.resumo.aprovados !== null).sort((a, b) => b.resumo.aprovados - a.resumo.aprovados).slice(0, 1).map((s) => `${s.serie}ª série (${pct(s.resumo.aprovados)})`)} />
        <Destaque icon={CalendarCheck} titulo="Série destaque com maior frequência" linhas={[...linhas].filter((s) => s.resumo.freq !== null).sort((a, b) => b.resumo.freq - a.resumo.freq).slice(0, 1).map((s) => `${s.serie}ª série (${pct(s.resumo.freq)})`)} />
      </div>
    </Card>
  );
}

export default function Conselho() {
  const { alunos, criterios, criteriosBase, carregando, salvarCriterios } = useRadar();
  const [periodoEsc, setPeriodoEsc] = useState(null);
  const p = periodoEsc ?? periodoPadrao(alunos, criterios);
  const rotulo = rotuloPeriodo(p, criterios);
  const ano = new Date().getFullYear();

  const turmas = useMemo(() => TURMAS.map((t) => calcularTurma(alunos, t.codigo, p, criterios)), [alunos, criterios, p]);
  const configs = useMemo(() => Object.fromEntries(TURMAS.map((t) => [t.codigo, configDaTurma(criteriosBase, t.codigo)])), [criteriosBase]);
  const series = useMemo(
    () => [...new Set(TURMAS.map((t) => t.serie))].map((serie) => {
      const calcs = turmas.filter((t) => t.serie === serie);
      return { serie, calcs, resumo: resumoSerie(calcs) };
    }),
    [turmas],
  );

  async function salvarTurma(codigo, valores) {
    await salvarCriterios({ ...criteriosBase, conselho: { ...(criteriosBase.conselho || {}), [codigo]: valores } });
  }

  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando…</p>;
  return (
    <>
      <PageHeader
        eyebrow="Acompanhar"
        titulo="Relatório do Conselho de Classe"
        acoes={alunos.length ? <button type="button" onClick={() => window.print()} className={botao("sinal")}><Printer className="size-5" aria-hidden="true" /> Imprimir ou salvar em PDF</button> : null}
      >
        Um quadro por turma, no modelo do conselho: quem está abaixo da média e da frequência, componentes com menor rendimento, intervenções e o resumo de cada série.
      </PageHeader>
      <div className="mb-6">
        <EnviarDados id="cc-envio" ajuda="Envie aqui os PDFs de notas e frequência de qualquer componente, inclusive Língua Portuguesa e Matemática, que alimentam as colunas próprias do conselho. O rendimento, a frequência média e as listas de cada turma são recalculados na hora." />
      </div>
      {!alunos.length ? (
        <Vazio icon={Users} titulo="O relatório aparece depois da importação" acao={<Link to="/importar" className={botao("sinal")}><FileUp className="size-5" aria-hidden="true" /> Importar PDFs</Link>}>
          Com as notas e frequências importadas, cada turma ganha seu quadro do Conselho de Classe automaticamente.
        </Vazio>
      ) : (
        <div className="space-y-6">
          <Card className="print:hidden">
            <div className="grid gap-4 sm:grid-cols-[16rem_1fr] sm:items-end">
              <Campo id="cc-periodo" rotulo="Período do conselho">
                <select id="cc-periodo" className={inputCls} value={p} onChange={(e) => setPeriodoEsc(Number(e.target.value))}>
                  {Array.from({ length: criterios.periodos }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{rotuloPeriodo(n, criterios)}</option>)}
                </select>
              </Campo>
              <p className="text-sm text-muted">Mostrando o {rotulo.toLowerCase()} de {ano}. Para o relatório de outro período, escolha-o ao lado: os números usam só as notas e frequências daquele período.</p>
            </div>
            <details className="mt-4 rounded-xl border border-line">
              <summary className="min-h-11 cursor-pointer px-4 py-3 text-sm font-semibold text-signal">Como cada número é calculado</summary>
              <ul className="list-disc space-y-1 border-t border-line px-8 py-3 text-sm">
                <li><strong>Média do estudante no período:</strong> média das notas dos componentes naquele período (só os que já começaram).</li>
                <li><strong>% de rendimento:</strong> estudantes com média no período igual ou acima de {fmt1(criterios.media)}, entre todos os que têm nota.</li>
                <li><strong>Frequência média:</strong> média da frequência dos estudantes no período; "abaixo da frequência" é menos de {criterios.freqMin}%.</li>
                <li><strong>% de aprovados:</strong> notas (estudante × componente) iguais ou acima de {fmt1(criterios.media)}.</li>
                <li><strong>Língua Portuguesa e Matemática:</strong> aparecem quando você importa os PDFs desses componentes em Outros componentes.</li>
                <li><strong>Curso e tutores</strong> já vêm preenchidos como no seu modelo e podem ser editados em cada turma.</li>
              </ul>
            </details>
          </Card>

          <section className="hidden print:block" aria-label="Capa">
            <p className="text-sm font-bold tracking-widest uppercase">Relatório do Conselho de Classe</p>
            <h2 className="text-4xl font-extrabold">{rotulo} / {ano}</h2>
          </section>

          {series.filter((s) => s.calcs.length).map((s) => (
            <div key={s.serie} className="space-y-6">
              {s.calcs.map((t) => <CartaoTurma key={t.turma} t={t} cfg={configs[t.turma]} c={criterios} rotulo={rotulo} onSalvar={salvarTurma} />)}
              <ResumoSerie serie={s.serie} calcs={s.calcs} resumo={s.resumo} c={criterios} rotulo={rotulo} configs={configs} />
            </div>
          ))}
          <Panorama series={series} c={criterios} rotulo={rotulo} />
        </div>
      )}
    </>
  );
}
