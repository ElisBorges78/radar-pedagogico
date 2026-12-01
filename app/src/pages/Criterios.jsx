import { useState } from "react";
import { Save, CircleCheck } from "lucide-react";
import { Card, PageHeader, Campo, inputCls, botao } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { COMPONENTES, TURMAS, listaComponentes, rotuloPeriodo } from "../lib/domain.js";

export default function Criterios() {
  const { carregando } = useRadar();
  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando…</p>;
  return <FormCriterios />;
}

function FormCriterios() {
  const { criteriosBase, criterios: efetivos, salvarCriterios } = useRadar();
  const [f, setF] = useState(criteriosBase);
  const [salvo, setSalvo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const set = (k, v) => {
    setSalvo(false);
    setF((x) => ({ ...x, [k]: v }));
  };
  const setInicio = (serie, comp, v) => {
    setSalvo(false);
    setF((x) => {
      const inicio = { ...(x.inicio || {}), [serie]: { ...(x.inicio?.[serie] || {}) } };
      if (v === "auto") delete inicio[serie][comp];
      else inicio[serie][comp] = Number(v);
      return { ...x, inicio };
    });
  };
  const grupos = [1, 2].map((serie) => {
    const turmas = TURMAS.filter((t) => t.serie === serie);
    const cods = turmas.map((t) => t.codigo);
    const comps = [...new Set(turmas.flatMap((t) => t.componentes))].map((k) => [k, COMPONENTES[k].nome]);
    return { serie, titulo: `${serie}ª série (turmas ${cods[0]} a ${cods[cods.length - 1]})`, turma: cods[0], comps, turmas };
  });
  const todosComps = listaComponentes();
  const num = (k) => (e) => set(k, e.target.value === "" ? "" : Number(e.target.value));

  async function enviar(e) {
    e.preventDefault();
    setSalvando(true);
    await salvarCriterios({
      ...f,
      media: Number(f.media) || 6,
      minRecuperacao: Number(f.minRecuperacao) || 0,
      freqMin: Number(f.freqMin) || 75,
      margemAlerta: Number(f.margemAlerta) || 0,
      periodos: Math.max(1, Math.min(4, Number(f.periodos) || 4)),
      aulasPeriodo: Object.fromEntries(todosComps.map((k) => [k, Number(f.aulasPeriodo?.[k]) || 20])),
    });
    setSalvando(false);
    setSalvo(true);
  }

  return (
    <>
      <PageHeader eyebrow="Ajustar" titulo="Regras de aprovação e frequência">
        Ajuste conforme o regimento da escola. Todas as projeções e alertas usam estes valores.
      </PageHeader>
      <form onSubmit={enviar} className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-xl font-bold">Notas</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo id="media" rotulo="Média para aprovação" dica="Nota de 0 a 10."><input id="media" type="number" step="0.1" min="0" max="10" className={inputCls} value={f.media} onChange={num("media")} /></Campo>
            <Campo id="rec" rotulo="Nota mínima para recuperação" dica="Abaixo disso, o aluno é reprovado direto."><input id="rec" type="number" step="0.1" min="0" max="10" className={inputCls} value={f.minRecuperacao} onChange={num("minRecuperacao")} /></Campo>
            <Campo id="per" rotulo="Períodos no ano" dica="De 1 a 4."><input id="per" type="number" min="1" max="4" className={inputCls} value={f.periodos} onChange={num("periodos")} /></Campo>
            <Campo id="nomeper" rotulo="Nome do período">
              <select id="nomeper" className={inputCls} value={f.nomePeriodo} onChange={(e) => set("nomePeriodo", e.target.value)}>
                <option>Bimestre</option><option>Trimestre</option><option>Semestre</option><option>Etapa</option>
              </select>
            </Campo>
          </div>
        </Card>
        <Card>
          <h2 className="mb-4 text-xl font-bold">Frequência</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo id="freq" rotulo="Frequência mínima (%)" dica="Abaixo disso há risco de reprovação por falta."><input id="freq" type="number" min="0" max="100" className={inputCls} value={f.freqMin} onChange={num("freqMin")} /></Campo>
            <Campo id="margem" rotulo="Margem de atenção (pontos)" dica="Avisa quando faltar pouco para o mínimo."><input id="margem" type="number" min="0" max="30" className={inputCls} value={f.margemAlerta} onChange={num("margemAlerta")} /></Campo>
            {todosComps.map((k) => (
              <Campo key={k} id={`aulas-${k}`} rotulo={`Aulas por período — ${COMPONENTES[k].curto}`} dica="Usado para converter faltas em percentual."><input id={`aulas-${k}`} type="number" min="1" className={inputCls} value={f.aulasPeriodo?.[k] ?? 20} onChange={(e) => set("aulasPeriodo", { ...f.aulasPeriodo, [k]: Number(e.target.value) })} /></Campo>
            ))}
          </div>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="mb-1 text-xl font-bold">Quando cada componente começou</h2>
          <p className="mb-4 text-sm text-muted">Componentes que começaram no meio do ano (por exemplo, no 2º semestre) só têm os últimos bimestres. Os anteriores ficam como "não começou": não contam como pendência, nem como nota ou falta. No modo automático, Robótica começa no 1º bimestre (os quatro bimestres) e Inteligência Artificial no 3º bimestre, junto com o 2º semestre.</p>
          <div className="grid gap-4 md:grid-cols-2">
            {grupos.map((g) => (
              <fieldset key={g.serie} className="rounded-xl border border-line p-4">
                <legend className="px-2 font-bold">{g.titulo}</legend>
                <div className="grid gap-3">
                  {g.comps.map(([comp, nome]) => {
                    const escolhido = f.inicio?.[g.serie]?.[comp];
                    const detectado = efetivos.inicioTurma?.[g.turma]?.[comp] ?? 1;
                    return (
                      <Campo key={comp} id={`ini-${g.serie}-${comp}`} rotulo={nome} dica={escolhido ? "Valor escolhido por você." : `Automático: hoje começa no ${rotuloPeriodo(detectado, f)}.`}>
                        <select id={`ini-${g.serie}-${comp}`} className={inputCls} value={escolhido ? String(escolhido) : "auto"} onChange={(e) => setInicio(g.serie, comp, e.target.value)}>
                          <option value="auto">Automático (recomendado)</option>
                          {Array.from({ length: Number(f.periodos) || 4 }, (_, i) => i + 1).map((p) => <option key={p} value={p}>Começou no {rotuloPeriodo(p, f)}</option>)}
                        </select>
                      </Campo>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        </Card>
        <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
          <button type="submit" disabled={salvando} className={botao("sinal")}><Save className="size-5" aria-hidden="true" /> {salvando ? "Salvando…" : "Salvar critérios"}</button>
          {salvo && <p role="status" className="flex items-center gap-2 font-semibold text-ok"><CircleCheck className="size-5" aria-hidden="true" /> Critérios salvos. Os alertas já usam as novas regras.</p>}
        </div>
      </form>
    </>
  );
}
