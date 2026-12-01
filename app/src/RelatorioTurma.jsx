import { useState, useEffect } from "react";
import { pb } from "./lib/pb";
import { gerarPdfLancamentos } from "./lib/gerarPdf";
import { gerarDiarioFrequencia, gerarDiarioNotas } from "./lib/gerarDiarioPdf";
import FileDownIcon from "icon:file-down";
import BookOpenIcon from "icon:book-open";
import RefreshCwIcon from "icon:refresh-cw";
import BarChart2Icon from "icon:bar-chart-2";
import AlertCircleIcon from "icon:alert-circle";

const TURMAS = ["100","101","102","103","200","203","204","205","300","301","302","303"];
const PERIODOS = { "1":"1º Período","2":"2º Período","3":"3º Período","4":"4º Período" };
const SEMESTRES = {
  "1": ["1","2"],
  "2": ["3","4"],
};

function corNota(n) {
  if (n == null) return "text-gray-500";
  if (n >= 7) return "text-emerald-400";
  if (n >= 5) return "text-amber-400";
  return "text-red-400";
}

export default function RelatorioTurma() {
  const [turma, setTurma] = useState("");
  const [periodo, setPeriodo] = useState("");
  const [tipo, setTipo] = useState("nota"); // "nota" | "frequencia"
  const [registros, setRegistros] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [buscado, setBuscado] = useState(false);

  async function buscar(e) {
    if (e) e.preventDefault();
    if (!turma) { setErro("Selecione a turma"); return; }
    setErro("");
    setCarregando(true);
    setBuscado(false);
    try {
      let filtro = `tipo = "${tipo}" && turma = "${turma}"`;
      if (periodo) filtro += ` && trimestre = "${periodo}"`;
      const res = await pb.collection("lancamentos").getList(1, 500, {
        filter: filtro,
        sort: "disciplina,aluno",
      });
      setRegistros(res.items);
      setBuscado(true);
    } catch {
      setErro("Não foi possível carregar os registros. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  // Agrupa por disciplina
  const porDisciplina = {};
  registros.forEach(r => {
    const key = r.disciplina || "Sem disciplina";
    if (!porDisciplina[key]) porDisciplina[key] = [];
    porDisciplina[key].push(r);
  });

  // Estatísticas gerais
  const mediaGeral = registros.length > 0 && tipo === "nota"
    ? (registros.reduce((s, r) => s + (r.valor_nota ?? 0), 0) / registros.filter(r => r.valor_nota != null).length).toFixed(1)
    : null;
  const totalFaltas = tipo === "frequencia"
    ? registros.reduce((s, r) => s + (r.faltas ?? 0), 0)
    : null;
  const pendentes = registros.filter(r => !r.sincronizado).length;

  const inputCls = "px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-iema-blue";

  return (
    <section aria-labelledby="titulo-relatorio" className="flex flex-col gap-5">
      {/* Cabeçalho */}
      <div className="flex items-center gap-2">
        <BarChart2Icon className="w-4 h-4 text-iema-blue" aria-hidden="true" />
        <h2 id="titulo-relatorio" className="font-display font-semibold text-gray-800 text-base">
          Relatório por Turma
        </h2>
      </div>

      {/* Filtros */}
      <form onSubmit={buscar} className="flex flex-wrap gap-3 items-end p-4 bg-white border border-gray-200 rounded-2xl">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rel-tipo" className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Tipo</label>
          <select id="rel-tipo" value={tipo} onChange={e => setTipo(e.target.value)} className={inputCls}>
            <option value="nota">Notas</option>
            <option value="frequencia">Frequências</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="rel-turma" className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Turma *</label>
          <select id="rel-turma" value={turma} onChange={e => { setTurma(e.target.value); setErro(""); }} className={inputCls} aria-required="true">
            <option value="">Selecione...</option>
            {TURMAS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="rel-periodo" className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Período</label>
          <select id="rel-periodo" value={periodo} onChange={e => setPeriodo(e.target.value)} className={inputCls}>
            <option value="">Todos</option>
            <optgroup label="1º Semestre">
              <option value="1">1º Período</option>
              <option value="2">2º Período</option>
            </optgroup>
            <optgroup label="2º Semestre">
              <option value="3">3º Período</option>
              <option value="4">4º Período</option>
            </optgroup>
          </select>
        </div>

        <div className="flex items-center gap-2 mt-auto">
          <button
            type="submit"
            disabled={carregando}
            className="flex items-center gap-2 px-4 py-2 bg-iema-blue hover:bg-blue-600 disabled:opacity-50 text-gray-800 text-sm font-semibold rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
          >
            <RefreshCwIcon className={`w-3.5 h-3.5 ${carregando ? "animate-spin" : ""}`} aria-hidden="true" />
            {carregando ? "Buscando..." : "Gerar relatório"}
          </button>

          {buscado && registros.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => tipo === "frequencia"
                  ? gerarDiarioFrequencia(registros, { turma, periodo })
                  : gerarDiarioNotas(registros, { turma, periodo })}
                className="flex items-center gap-2 px-4 py-2 border border-blue-400/40 hover:bg-blue-500/10 text-blue-300 hover:text-blue-200 text-sm font-semibold rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <BookOpenIcon className="w-3.5 h-3.5" aria-hidden="true" />
                Diário de Classe
              </button>
              <button
                type="button"
                onClick={() => gerarPdfLancamentos(registros, { tipo, turma, trimestre: periodo })}
                className="flex items-center gap-2 px-4 py-2 border border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-400 hover:text-emerald-300 text-sm font-semibold rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <FileDownIcon className="w-3.5 h-3.5" aria-hidden="true" />
                Relatório PDF
              </button>
            </>
          )}
        </div>

        {erro && (
          <p role="alert" className="w-full flex items-center gap-1.5 text-xs text-red-400">
            <AlertCircleIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />{erro}
          </p>
        )}
      </form>

      {/* Resultado */}
      {buscado && (
        <>
          {/* Resumo estatístico */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="flex flex-col gap-1 px-4 py-3 bg-white border border-gray-200 rounded-xl">
              <span className="text-[10px] text-gray-500 uppercase tracking-wider">Total de registros</span>
              <span className="text-2xl font-bold text-gray-800">{registros.length}</span>
            </div>
            <div className="flex flex-col gap-1 px-4 py-3 bg-white border border-gray-200 rounded-xl">
              <span className="text-[10px] text-gray-500 uppercase tracking-wider">Disciplinas</span>
              <span className="text-2xl font-bold text-gray-800">{Object.keys(porDisciplina).length}</span>
            </div>
            {mediaGeral !== null && (
              <div className="flex flex-col gap-1 px-4 py-3 bg-white border border-gray-200 rounded-xl">
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">Média geral</span>
                <span className={`text-2xl font-bold ${corNota(parseFloat(mediaGeral))}`}>{mediaGeral}</span>
              </div>
            )}
            {totalFaltas !== null && (
              <div className="flex flex-col gap-1 px-4 py-3 bg-white border border-gray-200 rounded-xl">
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">Total de faltas</span>
                <span className="text-2xl font-bold text-amber-400">{totalFaltas}</span>
              </div>
            )}
            <div className="flex flex-col gap-1 px-4 py-3 bg-white border border-gray-200 rounded-xl">
              <span className="text-[10px] text-gray-500 uppercase tracking-wider">Pendentes sync</span>
              <span className={`text-2xl font-bold ${pendentes > 0 ? "text-amber-400" : "text-emerald-400"}`}>{pendentes}</span>
            </div>
          </div>

          {registros.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-2 text-gray-500">
              <BarChart2Icon className="w-10 h-10" aria-hidden="true" />
              <p className="text-sm">Nenhum registro encontrado para essa combinação.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {Object.entries(porDisciplina).map(([disc, items]) => {
                const mediaDisc = tipo === "nota" && items.filter(r => r.valor_nota != null).length > 0
                  ? (items.reduce((s, r) => s + (r.valor_nota ?? 0), 0) / items.filter(r => r.valor_nota != null).length).toFixed(1)
                  : null;

                return (
                  <div key={disc} className="border border-gray-200 rounded-2xl overflow-hidden">
                    {/* Header disciplina */}
                    <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
                      <div>
                        <p className="text-sm font-bold text-gray-800">{disc}</p>
                        <p className="text-xs text-gray-500">{items[0]?.professor || "—"} · {items.length} aluno{items.length !== 1 ? "s" : ""}</p>
                      </div>
                      {mediaDisc && (
                        <div className="text-right">
                          <p className="text-[10px] text-gray-500">Média</p>
                          <p className={`text-lg font-bold ${corNota(parseFloat(mediaDisc))}`}>{mediaDisc}</p>
                        </div>
                      )}
                    </div>

                    {/* Tabela de alunos */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs" aria-label={`${disc} — Turma ${turma}`}>
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th scope="col" className="px-4 py-2.5 text-left font-semibold text-gray-500">Aluno</th>
                            <th scope="col" className="px-4 py-2.5 text-left font-semibold text-gray-500 hidden sm:table-cell">Período</th>
                            {tipo === "nota" && <th scope="col" className="px-4 py-2.5 text-center font-semibold text-gray-500">Nota</th>}
                            {tipo === "frequencia" && <th scope="col" className="px-4 py-2.5 text-center font-semibold text-gray-500">Faltas</th>}
                            <th scope="col" className="px-4 py-2.5 text-left font-semibold text-gray-500 hidden md:table-cell">Assunto</th>
                            <th scope="col" className="px-4 py-2.5 text-center font-semibold text-gray-500 hidden lg:table-cell">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((r, i) => (
                            <tr key={r.id} className={`border-b border-gray-200 hover:bg-gray-50 transition-colors ${i % 2 === 1 ? "bg-white" : ""}`}>
                              <td className="px-4 py-2.5 font-medium text-gray-800/90">{r.aluno}</td>
                              <td className="px-4 py-2.5 text-gray-500 hidden sm:table-cell">{PERIODOS[r.trimestre] || r.trimestre}</td>
                              {tipo === "nota" && (
                                <td className="px-4 py-2.5 text-center">
                                  <span className={`font-bold ${corNota(r.valor_nota)}`}>
                                    {r.valor_nota != null ? Number(r.valor_nota).toFixed(1) : "—"}
                                  </span>
                                </td>
                              )}
                              {tipo === "frequencia" && (
                                <td className="px-4 py-2.5 text-center">
                                  <span className={`font-bold ${r.faltas > 5 ? "text-red-400" : r.faltas > 2 ? "text-amber-400" : "text-emerald-400"}`}>
                                    {r.faltas != null ? r.faltas : "—"}
                                  </span>
                                </td>
                              )}
                              <td className="px-4 py-2.5 text-gray-500 hidden md:table-cell">{r.assunto || "—"}</td>
                              <td className="px-4 py-2.5 text-center hidden lg:table-cell">
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${r.sincronizado ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25" : "bg-amber-500/15 text-amber-300 border-amber-500/25"}`}>
                                  {r.sincronizado ? "✓ Sincronizado" : "Pendente"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
