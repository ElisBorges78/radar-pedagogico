import { useMemo, useState } from "react";
import { Link } from "react-router";
import { CircleCheck, CircleDashed, Circle, Minus, FileUp, Presentation, Printer } from "lucide-react";
import ApresentacaoLevantamento from "../components/ApresentacaoLevantamento.jsx";
import { Barra, Card, PageHeader, botao, cx } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { COMPONENTES, levantamento, rotuloPeriodo } from "../lib/domain.js";

const ESTADO = {
  completo: { cls: "bg-ok-soft text-ok", Icone: CircleCheck, txt: "Completo" },
  parcial: { cls: "bg-warn-soft text-warn", Icone: CircleDashed, txt: "Parcial" },
  vazio: { cls: "bg-neutral-soft text-muted", Icone: Circle, txt: "Pendente" },
  fora: { cls: "bg-white text-muted border border-dashed border-line", Icone: Minus, txt: "Não começou" },
};

export default function Levantamento() {
  const { alunos, criterios, carregando } = useRadar();
  const [modo, setModo] = useState(null);
  const lev = useMemo(() => levantamento(alunos, criterios), [alunos, criterios]);
  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando…</p>;
  const periodos = Array.from({ length: criterios.periodos }, (_, i) => i + 1);
  return (
    <>
      <PageHeader eyebrow="Conferir" titulo="Levantamento completo dos diários" acoes={
          <>
            <button type="button" className={botao(lev.pct === 100 ? "sinal" : "claro")} onClick={() => setModo("apresentar")} disabled={!alunos.length}><Presentation className="size-5" aria-hidden="true" /> Ver como apresentação</button>
            <button type="button" className={botao("claro")} onClick={() => setModo("imprimir")} disabled={!alunos.length}><Printer className="size-5" aria-hidden="true" /> Imprimir</button>
            <Link to="/importar" className={botao("claro")}><FileUp className="size-5" aria-hidden="true" /> Importar o que falta</Link>
          </>
        }>
        Veja, turma por turma, quais notas e frequências já entraram e o que ainda falta importar.
      </PageHeader>

      {lev.pct === 100 && alunos.length > 0 && (
        <p role="status" className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-ok bg-ok-soft px-4 py-3 font-semibold text-ok">
          <CircleCheck className="size-5" aria-hidden="true" /> Levantamento completo! Já pode apresentar ou imprimir o resultado.
          <button type="button" className={botao("sinal", "ml-auto")} onClick={() => setModo("apresentar")}><Presentation className="size-5" aria-hidden="true" /> Apresentar agora</button>
        </p>
      )}

      <Card className="mb-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-muted">Progresso geral</p>
            <p className="font-display num text-4xl font-extrabold">{lev.pct}%</p>
          </div>
          <p className="text-sm text-muted"><span className="num font-semibold text-ink">{lev.completas}</span> de <span className="num font-semibold text-ink">{lev.total}</span> etapas completas · <span className="num font-semibold text-ink">{lev.parciais}</span> parciais</p>
        </div>
        <Barra pct={lev.pct} className="mt-3" />
      </Card>

      {lev.linhas.some((l) => l.periodos.some((x) => x.estado === "fora")) && (
        <p className="mb-4 rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink">
          <strong>"Não começou"</strong> indica os bimestres anteriores ao início do componente na turma (por exemplo, componentes que começaram no 2º semestre). Eles não contam como pendência nem entram no percentual. Para mudar, use <Link to="/criterios" className="font-semibold underline">Critérios</Link>.
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <caption className="sr-only">Situação da importação por turma, componente, tipo de dado e período</caption>
          <thead className="bg-neutral-soft text-xs font-bold tracking-wide uppercase">
            <tr>
              <th scope="col" className="px-4 py-3">Turma</th>
              <th scope="col" className="px-3 py-3">Componente</th>
              <th scope="col" className="px-3 py-3">Dado</th>
              {periodos.map((p) => <th key={p} scope="col" className="px-3 py-3">{rotuloPeriodo(p, criterios, true)}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {lev.linhas.map((l) => (
              <tr key={`${l.turma}-${l.comp}-${l.tipo}`}>
                <th scope="row" className="px-4 py-2.5 font-bold">{l.turma}</th>
                <td className="px-3 py-2.5"><span className="mr-1.5 inline-block size-2.5 rounded-full" style={{ background: COMPONENTES[l.comp].cor }} aria-hidden="true" />{COMPONENTES[l.comp].curto}</td>
                <td className="px-3 py-2.5">{l.tipo === "notas" ? "Notas" : "Frequência"}</td>
                {l.periodos.map((x) => {
                  const e = ESTADO[x.estado];
                  return (
                    <td key={x.p} className="px-3 py-2">
                      <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", e.cls)}>
                        <e.Icone className="size-3.5" aria-hidden="true" />
                        {x.estado === "parcial" ? `${x.com}/${x.total}` : e.txt}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modo && <ApresentacaoLevantamento alunos={alunos} criterios={criterios} modo={modo} aoFechar={() => setModo(null)} />}
    </>
  );
}
