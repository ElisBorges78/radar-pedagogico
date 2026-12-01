import { useMemo, useState } from "react";
import { Link } from "react-router";
import { BarChart3, Layers, Trash2 } from "lucide-react";
import { Card, PageHeader, botao } from "../components/ui.jsx";
import Importador from "../components/Importador.jsx";
import { useRadar } from "../lib/store.jsx";
import { analisarFreq, analisarNotas, fmt1 } from "../lib/domain.js";

const media = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);

function ResumoComponente({ extra, alunos, criterios, aoRemover }) {
  const [confirmando, setConfirmando] = useState(false);
  const r = useMemo(() => {
    const lista = alunos.filter((a) => extra.turmas.includes(a.turma));
    const notas = lista.map((a) => analisarNotas(a, extra.key, criterios));
    const freqs = lista.map((a) => analisarFreq(a, extra.key, criterios));
    const comNotas = notas.filter((n) => n.media !== null);
    return {
      alunos: lista.length,
      mediaNotas: media(comNotas.map((n) => n.media)),
      mediaFreq: media(freqs.filter((f) => f.media !== null).map((f) => f.media)),
      aprovados: notas.filter((n) => n.status === "aprovado").length,
      apoio: notas.filter((n) => ["recuperacao", "reprovado", "risco"].includes(n.status)).length,
      comNotas: comNotas.length,
    };
  }, [extra, alunos, criterios]);
  return (
    <Card as="article" aria-labelledby={`comp-${extra.key}`}>
      <h3 id={`comp-${extra.key}`} className="flex items-center gap-2 text-xl font-bold">
        <span className="size-3.5 shrink-0 rounded-full" style={{ background: extra.cor }} aria-hidden="true" /> {extra.nome}
      </h3>
      <p className="mb-3 text-sm text-muted">Turmas: {extra.turmas.length ? [...extra.turmas].sort().join(", ") : "nenhuma ainda"}</p>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-neutral-soft p-3"><dt className="text-muted">Média das notas</dt><dd className="font-display num text-2xl font-extrabold">{fmt1(r.mediaNotas)}</dd></div>
        <div className="rounded-xl bg-neutral-soft p-3"><dt className="text-muted">Frequência média</dt><dd className="font-display num text-2xl font-extrabold">{r.mediaFreq === null ? "—" : `${fmt1(r.mediaFreq)}%`}</dd></div>
        <div className="rounded-xl bg-ok-soft p-3"><dt className="text-ok">Aprovados</dt><dd className="font-display num text-2xl font-extrabold text-ok">{r.aprovados}</dd></div>
        <div className="rounded-xl bg-warn-soft p-3"><dt className="text-warn">Precisam de apoio</dt><dd className="font-display num text-2xl font-extrabold text-warn">{r.apoio}</dd></div>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link to={`/graficos?visao=curso&curso=${extra.key}`} className={botao("sinal")}><BarChart3 className="size-5" aria-hidden="true" /> Ver gráficos</Link>
        <Link to="/destaques" className={botao("claro")}>Ver destaques</Link>
        {confirmando ? (
          <span className="flex flex-wrap items-center gap-2" role="group" aria-label={`Remover ${extra.nome}`}>
            <button type="button" onClick={aoRemover} className={botao("perigo")}>Sim, remover da lista</button>
            <button type="button" onClick={() => setConfirmando(false)} className={botao("claro")}>Cancelar</button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirmando(true)} className={botao("claro")}><Trash2 className="size-5" aria-hidden="true" /> Remover<span className="sr-only"> {extra.nome}</span></button>
        )}
      </div>
      {confirmando && <p className="mt-2 text-sm text-muted">O componente deixa de aparecer nas telas. As notas continuam guardadas: se você enviar PDFs com o mesmo nome, tudo volta.</p>}
    </Card>
  );
}

export default function Componentes() {
  const { alunos, criterios, criteriosBase, salvarCriterios, carregando } = useRadar();
  const extras = criteriosBase.extras || [];
  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando…</p>;
  return (
    <>
      <PageHeader eyebrow="Começar" titulo="Outros componentes">
        Tem PDFs de outra disciplina, como Matemática ou Língua Portuguesa? Envie aqui. O sistema cria o componente e gera as mesmas informações de Robótica e IA: alertas, projeção de aprovação, gráficos, destaques e levantamento.
      </PageHeader>

      {extras.length > 0 && (
        <section aria-labelledby="cadastrados" className="mb-10">
          <h2 id="cadastrados" className="mb-3 flex items-center gap-2 text-2xl font-bold"><Layers className="size-6 text-signal" aria-hidden="true" /> Componentes já cadastrados</h2>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {extras.map((e) => (
              <ResumoComponente
                key={e.key}
                extra={e}
                alunos={alunos}
                criterios={criterios}
                aoRemover={() => salvarCriterios({ ...criteriosBase, extras: extras.filter((x) => x.key !== e.key) })}
              />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="enviar-outros">
        <h2 id="enviar-outros" className="mb-3 text-2xl font-bold">Enviar PDFs de notas e frequência</h2>
        <Importador outros />
      </section>
    </>
  );
}
