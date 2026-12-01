import { useState, useEffect } from "react";
import { pb } from "./lib/pb";
import PlusIcon from "icon:plus";
import RefreshCwIcon from "icon:refresh-cw";
import ClipboardListIcon from "icon:clipboard-list";
import UserCheckIcon from "icon:user-check";
import UsersIcon from "icon:users";
import TrashIcon from "icon:trash";
import LancamentoModal from "./LancamentoModal";
import LancamentoTurmaModal from "./LancamentoTurmaModal";
import { gerarPdfLancamentos } from "./lib/gerarPdf";
import { gerarDiarioFrequencia, gerarDiarioNotas } from "./lib/gerarDiarioPdf";
import FileDownIcon from "icon:file-down";
import BookOpenIcon from "icon:book-open";
import RelatorioTurma from "./RelatorioTurma";

const ABAS = [
  { id: "nota",      label: "Notas",              icon: "📝" },
  { id: "frequencia",label: "Frequências",         icon: "📋" },
  { id: "relatorio", label: "Relatório por Turma", icon: "📊" },
];

const trimestres = { "1": "1º Per.", "2": "2º Per.", "3": "3º Per.", "4": "4º Per." };

function TabelaLancamentos({ tipo, refresh, onRegistros, onDelete }) {
  const [registros, setRegistros] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [atualizado, setAtualizado] = useState(null);

  function buscar(signal) {
    setCarregando(true);
    pb.collection("lancamentos")
      .getList(1, 100, { filter: `tipo = "${tipo}"`, sort: "-created", signal })
      .then(r => {
        setRegistros(r.items);
        if (onRegistros) onRegistros(r.items);
        setAtualizado(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
      })
      .catch(err => { if (!err?.isAbort && err?.name !== "AbortError") console.error(err); })
      .finally(() => setCarregando(false));
  }

  useEffect(() => {
    const controller = new AbortController();
    buscar(controller.signal);
    return () => controller.abort();
  }, [tipo, refresh]);

  function atualizar() {
    const controller = new AbortController();
    buscar(controller.signal);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-end gap-2 min-h-[20px]">
        {atualizado && <span className="text-[11px] text-gray-400">Atualizado às {atualizado}</span>}
        <button
          type="button"
          onClick={atualizar}
          disabled={carregando}
          className="p-1.5 rounded-lg text-gray-400 hover:text-iema-blue hover:bg-blue-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue disabled:opacity-40"
          aria-label="Atualizar lista"
        >
          <RefreshCwIcon className={`w-3.5 h-3.5 ${carregando ? "animate-spin" : ""}`} aria-hidden="true" />
        </button>
      </div>

      {carregando ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm gap-2">
          <span className="w-4 h-4 border-2 border-gray-200 border-t-iema-blue rounded-full animate-spin" aria-hidden="true" />
          Carregando...
        </div>
      ) : registros.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3 text-center border border-gray-200 rounded-2xl bg-gray-50">
          {tipo === "nota"
            ? <ClipboardListIcon className="w-8 h-8 text-gray-300" aria-hidden="true" />
            : <UserCheckIcon className="w-8 h-8 text-gray-300" aria-hidden="true" />
          }
          <p className="text-gray-400 text-sm">Nenhum lançamento ainda.</p>
          <p className="text-gray-300 text-xs">Use os botões acima para registrar.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
          <table className="w-full text-sm" aria-label={`Lista de ${tipo === "nota" ? "notas" : "frequências"}`}>
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">Aluno(a)</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">Turma</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap hidden sm:table-cell">Disciplina</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap hidden md:table-cell">Período</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  {tipo === "nota" ? "Nota" : "Faltas"}
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Status</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {registros.map((r, i) => (
                <tr key={r.id} className={`hover:bg-blue-50/50 transition-colors ${i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}>
                  <td className="px-4 py-3 text-gray-800 font-medium whitespace-nowrap">{r.aluno}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{r.turma}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap hidden sm:table-cell">{r.disciplina}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap hidden md:table-cell">{trimestres[r.trimestre] || r.trimestre}</td>
                  {tipo === "nota" ? (
                    <td className="px-4 py-3">
                      <span className={`font-bold text-base ${r.valor_nota >= 7 ? "text-emerald-600" : r.valor_nota >= 5 ? "text-amber-600" : "text-red-600"}`}>
                        {r.valor_nota != null ? Number(r.valor_nota).toFixed(1) : "—"}
                      </span>
                    </td>
                  ) : (
                    <td className="px-4 py-3">
                      <span className={`font-bold ${r.faltas === 0 ? "text-emerald-600" : "text-red-600"} text-base`}>
                        {r.faltas === 0 ? "✅ Presente" : r.faltas === 1 ? "❌ Ausente" : r.faltas != null ? r.faltas : "—"}
                      </span>
                    </td>
                  )}
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      r.sincronizado
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${r.sincronizado ? "bg-emerald-500" : "bg-amber-500"}`} aria-hidden="true" />
                      {r.sincronizado ? "Sincronizado" : "Pendente"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => onDelete && onDelete(r.id, r.aluno)}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                      aria-label={`Excluir registro de ${r.aluno}`}
                    >
                      <TrashIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function LancamentosTab() {
  const [abaAtiva, setAbaAtiva] = useState("nota");
  const [modalSingle, setModalSingle] = useState(null);
  const [modalTurma, setModalTurma] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [registrosVisiveis, setRegistrosVisiveis] = useState([]);

  function aoSalvar() { setRefresh(r => r + 1); }

  async function handleDelete(id, nome) {
    if (!confirm(`Excluir o registro de "${nome}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await pb.collection("lancamentos").delete(id);
      setRefresh(r => r + 1);
    } catch (err) {
      console.error("Erro ao excluir:", err);
      alert("Não foi possível excluir. Tente novamente.");
    }
  }

  return (
    <section aria-labelledby="titulo-lancamentos" className="flex flex-col gap-6 p-6">

      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 id="titulo-lancamentos" className="font-bold text-xl text-gray-800 flex items-center gap-2">
            <ClipboardListIcon className="w-5 h-5 text-iema-blue" aria-hidden="true" />
            Lançamentos Acadêmicos
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">Registre notas, frequências e acompanhe a sincronização</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              if (abaAtiva === "frequencia") {
                gerarDiarioFrequencia(registrosVisiveis);
              } else {
                gerarDiarioNotas(registrosVisiveis);
              }
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 hover:border-blue-400 text-blue-700 text-sm font-medium transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
          >
            <BookOpenIcon className="w-4 h-4" aria-hidden="true" />
            Diário de Classe
          </button>
          <button
            type="button"
            onClick={() => gerarPdfLancamentos(registrosVisiveis, { tipo: abaAtiva })}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 hover:border-emerald-300 text-gray-600 hover:text-emerald-700 text-sm font-medium transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
          >
            <FileDownIcon className="w-4 h-4" aria-hidden="true" />
            Relatório PDF
          </button>
          <button
            type="button"
            onClick={() => setModalSingle(abaAtiva)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-blue-50 hover:border-iema-blue/40 text-gray-600 hover:text-iema-blue text-sm font-medium transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
          >
            <PlusIcon className="w-4 h-4" aria-hidden="true" />
            Aluno avulso
          </button>
          <button
            type="button"
            onClick={() => setModalTurma(abaAtiva)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-iema-blue hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
          >
            <UsersIcon className="w-4 h-4" aria-hidden="true" />
            Lançar por turma
          </button>
        </div>
      </div>

      {/* Abas bem visíveis */}
      <div className="border-b border-gray-200">
        <nav role="tablist" aria-label="Tipo de lançamento" className="flex gap-1 -mb-px">
          {ABAS.map(aba => (
            <button
              key={aba.id}
              type="button"
              role="tab"
              id={`tab-${aba.id}`}
              aria-selected={abaAtiva === aba.id}
              aria-controls={`panel-${aba.id}`}
              onClick={() => setAbaAtiva(aba.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue focus-visible:ring-offset-2 ${
                abaAtiva === aba.id
                  ? "border-iema-blue text-iema-blue bg-blue-50/60 rounded-t-lg"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50 rounded-t-lg"
              }`}
            >
              <span aria-hidden="true" className="text-base">{aba.icon}</span>
              {aba.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Painéis */}
      {ABAS.map(aba => (
        <div
          key={aba.id}
          role="tabpanel"
          id={`panel-${aba.id}`}
          aria-labelledby={`tab-${aba.id}`}
          style={{ display: abaAtiva === aba.id ? undefined : "none" }}
        >
          {aba.id === "relatorio"
            ? <RelatorioTurma />
            : <TabelaLancamentos tipo={aba.id} refresh={refresh} onRegistros={aba.id === abaAtiva ? setRegistrosVisiveis : undefined} onDelete={handleDelete} />
          }
        </div>
      ))}

      {/* Modais */}
      {modalSingle && (
        <LancamentoModal
          tipo={modalSingle}
          onClose={() => setModalSingle(null)}
          onSaved={aoSalvar}
        />
      )}
      {modalTurma && (
        <LancamentoTurmaModal
          tipo={modalTurma}
          onClose={() => setModalTurma(null)}
          onSaved={aoSalvar}
        />
      )}
    </section>
  );
}
