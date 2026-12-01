import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { FileDown, UserPlus, Search, Trash2, FileUp, Users } from "lucide-react";
import { Card, PageHeader, SeletorTurma, Campo, inputCls, botao, BadgeSituacao, BadgeFreq, Vazio, Legenda, cx } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { CODIGOS, TURMAS, ehAtencao, ehUrgente, COMPONENTES, componentesDaTurma, fmt1, formatarNome, resumoAluno, turmaInfo } from "../lib/domain.js";

const FILTROS = [
  { id: "todos", rotulo: "Todos", serve: () => true },
  { id: "urgentes", rotulo: "Precisam de ação", serve: ehUrgente },
  { id: "atencao", rotulo: "Em atenção", serve: ehAtencao },
  { id: "reprov-final", rotulo: "Reprovados no resultado final", serve: (r) => !!r.resultadoFinal?.reprovado },
  { id: "ok", rotulo: "Em dia", serve: (r) => !ehUrgente(r) && r.situacao === "aprovado" && r.freqStatus !== "atencao" },
];

function Chip({ ativo, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={cx(
        "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
        ativo ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-signal",
      )}
    >
      {children}
    </button>
  );
}

export default function Alunos() {
  const { alunos, criterios, adicionarAluno, removerTurma, carregando } = useRadar();
  const [params, setParams] = useSearchParams();
  const turma = CODIGOS.includes(params.get("turma")) ? params.get("turma") : "todas";
  const [busca, setBusca] = useState("");
  const situacaoInicial = params.get("situacao");
  const [situacao, setSituacao] = useState(FILTROS.some((f) => f.id === situacaoInicial) ? situacaoInicial : "todos");
  const [novoNome, setNovoNome] = useState("");
  const [novaTurma, setNovaTurma] = useState(turma === "todas" ? "100" : turma);
  const [msg, setMsg] = useState("");
  const [gerando, setGerando] = useState(false);
  const [confirmaLimpar, setConfirmaLimpar] = useState(false);

  const linhas = useMemo(() => {
    const k = busca.trim().toLowerCase();
    return alunos
      .filter((a) => (turma === "todas" || a.turma === turma) && (!k || a.nome.toLowerCase().includes(k)))
      .sort((a, b) => a.turma.localeCompare(b.turma) || a.nome.localeCompare(b.nome))
      .map((a) => ({ a, r: resumoAluno(a, criterios) }))
      .filter(({ r }) => FILTROS.find((f) => f.id === situacao).serve(r));
  }, [alunos, criterios, turma, busca, situacao]);

  async function adicionar(e) {
    e.preventDefault();
    if (novoNome.trim().split(/\s+/).length < 2) {
      setMsg("Digite o nome completo do aluno (nome e sobrenome).");
      return;
    }
    const r = await adicionarAluno(novaTurma, formatarNome(novoNome.toUpperCase()));
    setMsg(r.duplicado ? `${r.aluno.nome} já está na turma ${novaTurma}; nenhum cadastro repetido foi criado.` : `${r.aluno.nome} foi adicionado à turma ${novaTurma}.`);
    if (!r.duplicado) setNovoNome("");
  }

  async function exportar() {
    setGerando(true);
    await new Promise((r) => setTimeout(r, 30));
    try {
      const { gerarRelatorioTurma } = await import("../lib/relatorio.js");
      gerarRelatorioTurma({ alunos, criterios, turmas: turma === "todas" ? CODIGOS : [turma] });
    } finally {
      setGerando(false);
    }
  }

  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando alunos…</p>;

  return (
    <>
      <PageHeader
        eyebrow="Acompanhar"
        titulo="Alunos"
        acoes={
          <button type="button" onClick={exportar} disabled={!linhas.length || gerando} className={botao("primario")}>
            <FileDown className="size-5" aria-hidden="true" /> {gerando ? "Gerando PDF…" : turma === "todas" ? "Exportar PDF de todas as turmas" : `Exportar PDF da turma ${turma}`}
          </button>
        }
      >
        Escolha uma turma e clique no nome do aluno para ver a evolução por período e a projeção. O botão ao lado gera o PDF da turma.
      </PageHeader>

      <Card className="mb-6 space-y-5">
        <div>
          <p className="mb-2 text-sm font-semibold">1. Escolha a turma</p>
          <div className="flex flex-wrap gap-2">
            <Chip ativo={turma === "todas"} onClick={() => setParams({})}>Todas</Chip>
            {TURMAS.map((t) => (
              <Chip key={t.codigo} ativo={turma === t.codigo} onClick={() => setParams({ turma: t.codigo })}>
                {t.codigo}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">
            {turma === "todas"
              ? "Turmas 100 a 103 (1ª série) e 200 a 205 (2ª série)."
              : `Turma ${turma} — ${turmaInfo(turma).serie}ª série · ${componentesDaTurma(turma).map((k) => COMPONENTES[k].nome).join(" e ")}.`}
          </p>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">2. Filtre por situação (opcional)</p>
          <div className="flex flex-wrap gap-2">
            {FILTROS.map((f) => (
              <Chip key={f.id} ativo={situacao === f.id} onClick={() => setSituacao(f.id)}>{f.rotulo}</Chip>
            ))}
          </div>
        </div>
        <Campo id="busca" rotulo="3. Ou procure um aluno pelo nome">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input id="busca" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} className={`${inputCls} pl-10`} placeholder="Digite parte do nome" />
          </div>
        </Campo>
      </Card>

      {!alunos.length ? (
        <Vazio icon={Users} titulo="Nenhum aluno cadastrado ainda" acao={<Link to="/importar" className={botao("sinal")}><FileUp className="size-5" aria-hidden="true" /> Importar PDFs</Link>}>
          Importe os PDFs do diário ou cadastre o primeiro aluno no formulário abaixo.
        </Vazio>
      ) : linhas.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white p-6 text-center text-muted">Nenhum aluno encontrado com esses filtros. Tente escolher "Todos" ou outra turma.</p>
      ) : (
        <>
          {/* Tabela no computador */}
          <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Alunos com média, frequência e situação</caption>
              <thead className="bg-neutral-soft text-xs font-bold tracking-wide text-ink uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3">Aluno</th>
                  <th scope="col" className="px-3 py-3">Turma</th>
                  <th scope="col" className="px-3 py-3">Média final</th>
                  <th scope="col" className="px-3 py-3">% de faltas</th>
                  <th scope="col" className="px-3 py-3">Frequência</th>
                  <th scope="col" className="px-3 py-3">Projeção</th>
                  <th scope="col" className="px-3 py-3">Por faltas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {linhas.map(({ a, r }) => (
                  <tr key={a.id} className="hover:bg-paper">
                    <th scope="row" className="px-4 py-3 font-semibold">
                      <Link to={`/alunos/${a.id}`} className="underline decoration-signal/40 underline-offset-4 hover:decoration-signal">{a.nome}</Link>
                    </th>
                    <td className="num px-3 py-3">{a.turma}</td>
                    <td className="num px-3 py-3 font-semibold">{fmt1(r.mediaGeral)}{r.mediaGeral !== null && !r.mediaFinalFechada && <span className="ml-1 text-xs font-medium text-muted">parcial</span>}</td>
                    <td className="num px-3 py-3 font-semibold">{r.faltasPctGeral === null ? "—" : `${fmt1(r.faltasPctGeral)}%`}</td>
                    <td className="num px-3 py-3">{r.freqGeral === null ? "—" : `${fmt1(r.freqGeral)}%`}</td>
                    <td className="px-3 py-3"><BadgeSituacao status={r.situacao} />{r.resultadoFinal && <span className="mt-1 block text-xs font-semibold">Final: {r.resultadoFinal.rotulo}</span>}</td>
                    <td className="px-3 py-3"><BadgeFreq status={r.freqStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Cartões no celular */}
          <ul className="space-y-3 md:hidden">
            {linhas.map(({ a, r }) => (
              <li key={a.id}>
                <Link to={`/alunos/${a.id}`} className="block rounded-2xl border border-line bg-white p-4">
                  <span className="block font-bold">{a.nome}</span>
                  <span className="text-sm text-muted">Turma {a.turma} · média final <span className="num font-semibold text-ink">{fmt1(r.mediaGeral)}</span>{r.mediaGeral !== null && !r.mediaFinalFechada && " (parcial)"} · faltas <span className="num font-semibold text-ink">{r.faltasPctGeral === null ? "—" : `${fmt1(r.faltasPctGeral)}%`}</span> · freq. <span className="num font-semibold text-ink">{r.freqGeral === null ? "—" : `${fmt1(r.freqGeral)}%`}</span></span>
                  <span className="mt-2 flex flex-wrap gap-2"><BadgeSituacao status={r.situacao} /><BadgeFreq status={r.freqStatus} /></span>
                  {r.resultadoFinal && <span className="mt-2 block text-sm font-semibold">Resultado final: {r.resultadoFinal.rotulo}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <Legenda className="mt-6" />

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <Card as="section" aria-labelledby="add">
          <h2 id="add" className="mb-3 flex items-center gap-2 text-xl font-bold"><UserPlus className="size-5 text-signal" aria-hidden="true" /> Cadastrar aluno</h2>
          <form onSubmit={adicionar} className="grid gap-3 sm:grid-cols-2">
            <Campo id="novo-nome" rotulo="Nome completo" className="sm:col-span-2"><input id="novo-nome" className={inputCls} value={novoNome} onChange={(e) => setNovoNome(e.target.value)} autoComplete="off" /></Campo>
            <Campo id="nova-turma" rotulo="Turma"><SeletorTurma id="nova-turma" valor={novaTurma} onChange={setNovaTurma} /></Campo>
            <div className="flex items-end"><button type="submit" className={botao("sinal", "w-full")}>Adicionar aluno</button></div>
          </form>
          {msg && <p role="status" className="mt-3 text-sm font-medium text-signal">{msg}</p>}
        </Card>

        {turma !== "todas" && (
          <Card as="section" aria-labelledby="limpar" className="border-danger/30">
            <h2 id="limpar" className="mb-2 text-xl font-bold">Limpar turma {turma}</h2>
            <p className="mb-3 text-sm text-muted">Remove todos os alunos desta turma e seus lançamentos. Útil para reiniciar uma importação.</p>
            {!confirmaLimpar ? (
              <button type="button" onClick={() => setConfirmaLimpar(true)} className={botao("perigo")}><Trash2 className="size-5" aria-hidden="true" /> Limpar esta turma</button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <p className="w-full font-semibold text-danger">Tem certeza? Isso não pode ser desfeito.</p>
                <button type="button" className={botao("perigo")} onClick={async () => { await removerTurma(turma); setConfirmaLimpar(false); }}>Sim, remover tudo</button>
                <button type="button" className={botao("claro")} onClick={() => setConfirmaLimpar(false)}>Cancelar</button>
              </div>
            )}
          </Card>
        )}
      </div>
    </>
  );
}
