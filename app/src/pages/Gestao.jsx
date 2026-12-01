import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Printer, ClipboardPen, Gauge, ListChecks, Target, UsersRound, MessageSquareText } from "lucide-react";
import EnviarDados from "../components/EnviarDados.jsx";
import { Card, PageHeader, Campo, Vazio, botao, inputCls, cx } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { TURMAS, fmt1, rotuloPeriodo } from "../lib/domain.js";
import { calcularTurma, periodoPadrao, resumoSerie } from "../lib/conselho.js";
import { AREAS } from "../lib/areas.js";
import { STATUS, consolidar } from "../lib/gestao.js";

const COR_STATUS = { Pendente: "bg-warn-soft text-warn", "Em andamento": "bg-signal-soft text-signal", Resolvido: "bg-ok-soft text-ok" };
const COR_RESULTADO = { Sim: "bg-ok-soft text-ok", Parcialmente: "bg-warn-soft text-warn", Não: "bg-danger-soft text-danger" };

function Etiqueta({ cor, children }) {
  return <span className={cx("inline-block rounded-full px-2.5 py-0.5 text-xs font-bold", cor)}>{children}</span>;
}

function SeletorStatus({ chave, valor, onMudar }) {
  return (
    <>
      <label htmlFor={`st-${chave}`} className="sr-only">Situação</label>
      <select id={`st-${chave}`} value={valor} onChange={(e) => onMudar(chave, e.target.value)} className="min-h-11 rounded-lg border border-[#9a9380] bg-white px-2 text-sm font-semibold nao-imprimir">
        {STATUS.map((s) => <option key={s}>{s}</option>)}
      </select>
      <span className="hidden print:inline"><Etiqueta cor={COR_STATUS[valor]}>{valor}</Etiqueta></span>
    </>
  );
}

function Tabela({ legenda, cols, children, vazio, vazioTexto }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
        <caption className="sr-only">{legenda}</caption>
        <thead><tr className="border-b-2 border-ink text-xs">{cols.map((c) => <th key={c} scope="col" className="px-2 py-2 font-bold">{c}</th>)}</tr></thead>
        <tbody>
          {vazio && <tr><td colSpan={cols.length} className="px-2 py-4 text-muted">{vazioTexto}</td></tr>}
          {children}
        </tbody>
      </table>
    </div>
  );
}

function Secao({ id, icon: Icon, titulo, ajuda, children }) {
  return (
    <Card as="section" aria-labelledby={id} className="print:break-inside-avoid print:shadow-none">
      <h2 id={id} className="flex items-center gap-2 text-xl font-extrabold"><Icon className="size-5 text-signal" aria-hidden="true" /> {titulo}</h2>
      {ajuda && <p className="mb-3 mt-1 text-sm text-muted">{ajuda}</p>}
      <div className={ajuda ? "" : "mt-3"}>{children}</div>
    </Card>
  );
}

export default function Gestao() {
  const { alunos, criterios, criteriosBase, carregando, salvarCriterios } = useRadar();
  const [periodo, setPeriodo] = useState("todos");
  const [area, setArea] = useState("todas");
  const [erro, setErro] = useState("");
  const tudo = useMemo(() => consolidar(criteriosBase), [criteriosBase]);
  const status = criteriosBase.gestaoStatus || {};
  const filtra = (l) => (periodo === "todos" || l.p === Number(periodo)) && (area === "todas" || l.area === area);
  const enc = tudo.encaminhamentos.filter(filtra);
  const intv = tudo.intervencoes.filter(filtra);
  const ava = tudo.avaliacoes.filter(filtra);
  const pri = tudo.prioritarios.filter(filtra);
  const pDados = periodo === "todos" ? periodoPadrao(alunos, criterios) : Number(periodo);
  const turmasDados = useMemo(() => TURMAS.map((t) => calcularTurma(alunos, t.codigo, pDados, criterios)), [alunos, criterios, pDados]);
  const geral = useMemo(() => resumoSerie(turmasDados), [turmasDados]);
  const totais = useMemo(() => {
    const com = turmasDados.filter((t) => t.temDados);
    return { lidos: com.reduce((s, t) => s + Math.max(t.nNota, t.nFreq), 0), abaixoMedia: com.reduce((s, t) => s + t.abaixoMedia.length, 0), abaixoFreq: com.reduce((s, t) => s + t.abaixoFreq.length, 0), turmas: com.length };
  }, [turmasDados]);
  const st = (chave) => status[chave] || "Pendente";
  const rot = (p) => rotuloPeriodo(p, criterios);
  const pendentes = enc.filter((l) => st(l.chave) === "Pendente").length + intv.filter((l) => st(l.chave) === "Pendente").length;

  async function mudar(chave, v) {
    setErro("");
    try {
      await salvarCriterios({ ...criteriosBase, gestaoStatus: { ...status, [chave]: v } });
    } catch {
      setErro("Não foi possível guardar a mudança agora. Tente de novo em instantes.");
    }
  }

  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando…</p>;
  const nada = !tudo.encaminhamentos.length && !tudo.intervencoes.length && !tudo.avaliacoes.length && !tudo.prioritarios.length;
  const resumo = [
    { n: enc.length, t: "Encaminhamentos à gestão", icon: MessageSquareText },
    { n: intv.length, t: "Intervenções propostas", icon: Target },
    { n: pri.length, t: "Estudantes prioritários", icon: UsersRound },
    { n: pendentes, t: "Ainda pendentes", icon: ListChecks },
  ];
  return (
    <>
      <PageHeader
        eyebrow="Acompanhar"
        titulo="Gestão pedagógica"
        acoes={!nada ? <button type="button" onClick={() => window.print()} className={botao("sinal")}><Printer className="size-5" aria-hidden="true" /> Imprimir ou salvar em PDF</button> : null}
      >
        Tudo o que as áreas registraram no Conselho de Classe, reunido em um só lugar: encaminhamentos à gestão, intervenções ao longo dos bimestres e o resultado delas.
      </PageHeader>
      <div className="mb-6">
        <EnviarDados id="gp-envio" ajuda="Envie PDFs de notas e frequência de qualquer componente. Os indicadores dos estudantes logo abaixo são recalculados com os arquivos enviados." />
      </div>
      {alunos.length > 0 && (
        <Card as="section" aria-labelledby="gp-ind" className="mb-6 print:break-inside-avoid print:shadow-none">
          <h2 id="gp-ind" className="flex items-center gap-2 text-xl font-extrabold"><Gauge className="size-5 text-signal" aria-hidden="true" /> Indicadores dos arquivos enviados</h2>
          <p className="mb-4 mt-1 text-sm text-muted">{rotuloPeriodo(pDados, criterios)}{periodo === "todos" ? " (último com dados)." : ""} Estudantes abaixo da média: menos de {fmt1(criterios.media)}. Abaixo da frequência: menos de {criterios.freqMin}%.</p>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {[
              ["Estudantes lidos", totais.lidos],
              ["Abaixo da média", totais.abaixoMedia],
              ["Abaixo da frequência", totais.abaixoFreq],
              ["% de rendimento", geral.rendimento === null ? "—" : `${fmt1(geral.rendimento)}%`],
              ["Frequência média", geral.freq === null ? "—" : `${fmt1(geral.freq)}%`],
            ].map(([t, v]) => (
              <div key={t} className="rounded-xl bg-paper p-3 text-center"><dt className="text-xs font-semibold text-muted">{t}</dt><dd className="font-display num text-2xl font-extrabold">{v}</dd></div>
            ))}
          </dl>
          {totais.turmas > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
                <caption className="sr-only">Indicadores por turma no período escolhido</caption>
                <thead><tr className="border-b-2 border-ink text-xs">{["Turma", "Estudantes", "Abaixo da média", "Abaixo da frequência", "% rendimento", "Frequência média"].map((c) => <th key={c} scope="col" className="px-2 py-2 font-bold">{c}</th>)}</tr></thead>
                <tbody>
                  {turmasDados.filter((t) => t.temDados).map((t) => (
                    <tr key={t.turma} className="border-b border-line">
                      <th scope="row" className="px-2 py-2 font-bold">Turma {t.turma}</th>
                      <td className="num px-2 py-2">{Math.max(t.nNota, t.nFreq)}</td>
                      <td className="num px-2 py-2">{t.abaixoMedia.length}</td>
                      <td className="num px-2 py-2">{t.abaixoFreq.length}</td>
                      <td className="num px-2 py-2">{t.rendimento === null ? "—" : `${fmt1(t.rendimento)}%`}</td>
                      <td className="num px-2 py-2">{t.freqMedia === null ? "—" : `${fmt1(t.freqMedia)}%`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-3 rounded-xl bg-neutral-soft p-3 text-sm text-muted">Ainda não há notas nem frequência neste bimestre. Envie os arquivos acima para preencher.</p>
          )}
        </Card>
      )}
      {nada ? (
        <Vazio icon={ClipboardPen} titulo="Ainda não há registros das áreas" acao={<Link to="/areas" className={botao("sinal")}>Abrir o acompanhamento por área</Link>}>
          Quando as áreas salvarem seus acompanhamentos, os encaminhamentos, as intervenções e as avaliações aparecem aqui automaticamente.
        </Vazio>
      ) : (
        <div className="space-y-6">
          <Card className="nao-imprimir">
            <div className="grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
              <Campo id="gp-periodo" rotulo="Bimestre">
                <select id="gp-periodo" className={inputCls} value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
                  <option value="todos">Todos os bimestres</option>
                  {Array.from({ length: criterios.periodos }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{rot(n)}</option>)}
                </select>
              </Campo>
              <Campo id="gp-area" rotulo="Área">
                <select id="gp-area" className={inputCls} value={area} onChange={(e) => setArea(e.target.value)}>
                  <option value="todas">Todas as áreas</option>
                  {AREAS.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
                </select>
              </Campo>
            </div>
            {erro && <p role="alert" className="mt-3 font-semibold text-danger">{erro}</p>}
          </Card>

          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {resumo.map(({ n, t, icon: Icon }) => (
              <div key={t} className="rounded-2xl border border-line bg-white p-4">
                <dt className="flex items-center gap-2 text-sm font-semibold text-muted"><Icon className="size-4" aria-hidden="true" /> {t}</dt>
                <dd className="font-display num text-3xl font-extrabold">{n}</dd>
              </div>
            ))}
          </dl>

          <Secao id="gp-enc" icon={MessageSquareText} titulo="Encaminhamentos para a gestão pedagógica" ajuda="O que cada área pediu à gestão. Marque a situação conforme for resolvendo.">
            <Tabela legenda="Encaminhamentos das áreas para a gestão" cols={["Área", "Bimestre", "Necessidade identificada", "Turma/Série", "Encaminhamento solicitado", "Situação"]} vazio={!enc.length} vazioTexto="Nenhum encaminhamento neste filtro.">
              {enc.map((l) => (
                <tr key={l.chave} className="border-b border-line align-top">
                  <th scope="row" className="px-2 py-2 font-bold">{l.areaNome}</th>
                  <td className="px-2 py-2 whitespace-nowrap">{rot(l.p)}</td>
                  <td className="px-2 py-2">{l.necessidade || "—"}</td>
                  <td className="px-2 py-2">{l.turma || "—"}</td>
                  <td className="px-2 py-2">{l.encaminhamento || "—"}</td>
                  <td className="px-2 py-1"><SeletorStatus chave={l.chave} valor={st(l.chave)} onMudar={mudar} /></td>
                </tr>
              ))}
            </Tabela>
          </Secao>

          <Secao id="gp-int" icon={Target} titulo="Intervenções ao longo dos bimestres" ajuda="As ações propostas por cada área, em ordem de bimestre, com responsável, prazo e andamento.">
            <Tabela legenda="Intervenções propostas pelas áreas" cols={["Bimestre", "Área", "Ação proposta", "Objetivo", "Público-alvo", "Responsável", "Prazo", "Andamento"]} vazio={!intv.length} vazioTexto="Nenhuma intervenção neste filtro.">
              {intv.map((l) => (
                <tr key={l.chave} className="border-b border-line align-top">
                  <th scope="row" className="px-2 py-2 font-bold whitespace-nowrap">{rot(l.p)}</th>
                  <td className="px-2 py-2">{l.areaNome}</td>
                  <td className="px-2 py-2">{l.acao || "—"}</td>
                  <td className="px-2 py-2">{l.objetivo || "—"}</td>
                  <td className="px-2 py-2">{l.publico || "—"}</td>
                  <td className="px-2 py-2">{l.responsavel || "—"}</td>
                  <td className="px-2 py-2">{l.prazo || "—"}</td>
                  <td className="px-2 py-1"><SeletorStatus chave={l.chave} valor={st(l.chave)} onMudar={mudar} /></td>
                </tr>
              ))}
            </Tabela>
          </Secao>

          <Secao id="gp-ava" icon={ListChecks} titulo="Resultado das intervenções" ajuda="O que foi avaliado no bimestre seguinte: houve resultado e quais as evidências.">
            <Tabela legenda="Avaliação das intervenções anteriores" cols={["Avaliado em", "Área", "Intervenção realizada", "Houve resultado?", "Evidências observadas"]} vazio={!ava.length} vazioTexto="Nenhuma avaliação neste filtro.">
              {ava.map((l, i) => (
                <tr key={i} className="border-b border-line align-top">
                  <th scope="row" className="px-2 py-2 font-bold whitespace-nowrap">{rot(l.p)}</th>
                  <td className="px-2 py-2">{l.areaNome}</td>
                  <td className="px-2 py-2">{l.intervencao || "—"}</td>
                  <td className="px-2 py-2">{l.resultado ? <Etiqueta cor={COR_RESULTADO[l.resultado]}>{l.resultado}</Etiqueta> : "—"}</td>
                  <td className="px-2 py-2">{l.evidencias || "—"}</td>
                </tr>
              ))}
            </Tabela>
          </Secao>

          <Secao id="gp-pri" icon={UsersRound} titulo="Estudantes com acompanhamento prioritário" ajuda="Os casos indicados pelas áreas. Quem aparece em mais de uma área merece atenção redobrada.">
            <Tabela legenda="Estudantes prioritários de todas as áreas" cols={["Estudante", "Turma", "Área / componente", "Bimestre", "Situação identificada", "Encaminhamento"]} vazio={!pri.length} vazioTexto="Nenhum estudante prioritário neste filtro.">
              {pri.map((l, i) => (
                <tr key={i} className="border-b border-line align-top">
                  <th scope="row" className="px-2 py-2 font-bold">{l.nome}</th>
                  <td className="num px-2 py-2">{l.turma || "—"}</td>
                  <td className="px-2 py-2">{l.areaNome}{l.componente ? ` / ${l.componente}` : ""}</td>
                  <td className="px-2 py-2 whitespace-nowrap">{rot(l.p)}</td>
                  <td className="px-2 py-2">{l.situacao || "—"}</td>
                  <td className="px-2 py-2">{l.encaminhamento || "—"}</td>
                </tr>
              ))}
            </Tabela>
          </Secao>
        </div>
      )}
    </>
  );
}
