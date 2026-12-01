import { useState, useEffect } from "react";
import { pb } from "./lib/pb";
import ExternalLinkIcon from "icon:external-link";
import RefreshCwIcon from "icon:refresh-cw";
import CheckCircleIcon from "icon:check-circle";
import AlertCircleIcon from "icon:alert-circle";
import ClipboardListIcon from "icon:clipboard-list";
import UserCheckIcon from "icon:user-check";
import ArrowRightIcon from "icon:arrow-right";
import DownloadIcon from "icon:download";

const IBUTUMY_URL = "https://ibutumy.iema.ma.gov.br/login#";
const TURMAS = ["100","101","102","103","200","203","204","205","300","301","302","303"];
const PERIODOS = { "1": "1º Período", "2": "2º Período", "3": "3º Período", "4": "4º Período" };

function gerarCSV(registros, tipo) {
  const cabecalho = tipo === "nota"
    ? ["Aluno","Turma","Disciplina","Período","Nota","Assunto","Professor"]
    : ["Aluno","Turma","Disciplina","Período","Faltas","Assunto","Professor"];
  const linhas = registros.map(r => [
    r.aluno, r.turma, r.disciplina,
    PERIODOS[r.trimestre] || r.trimestre,
    tipo === "nota" ? r.valor : r.faltas,
    r.assunto || "",
    r.professor || "",
  ].map(v => `"${String(v || "").replace(/"/g, '""')}"`).join(","));
  return [cabecalho.join(","), ...linhas].join("\n");
}

function baixarCSV(conteudo, nome) {
  const blob = new Blob(["\uFEFF" + conteudo], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = nome; a.click();
  URL.revokeObjectURL(url);
}

function CardResumo({ label, valor, cor, icon }) {
  return (
    <div className={`flex items-center gap-3 bg-white border rounded-xl px-4 py-3 shadow-sm`} style={{ borderColor: cor + "40" }}>
      <span className="text-2xl">{icon}</span>
      <div>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-xl font-bold" style={{ color: cor }}>{valor}</p>
      </div>
    </div>
  );
}

function TabelaSincronizacao({ registros, tipo, turmaFiltro, periodoFiltro, selecionados, onToggle, onToggleAll }) {
  const filtrados = registros.filter(r =>
    (!turmaFiltro || r.turma === turmaFiltro) &&
    (!periodoFiltro || r.trimestre === periodoFiltro)
  );

  if (filtrados.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 gap-2 text-center border border-gray-200 rounded-xl bg-gray-50">
        <p className="text-gray-400 text-sm">Nenhum registro encontrado com esses filtros.</p>
      </div>
    );
  }

  const todosSelecionados = filtrados.every(r => selecionados.includes(r.id));

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="px-3 py-3">
              <input
                type="checkbox"
                checked={todosSelecionados}
                onChange={() => onToggleAll(filtrados, todosSelecionados)}
                className="rounded border-gray-300 text-[#1a7a6e] focus:ring-[#1a7a6e]"
                aria-label="Selecionar todos"
              />
            </th>
            <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Aluno(a)</th>
            <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Turma</th>
            <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">Disciplina</th>
            <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">Período</th>
            <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
              {tipo === "nota" ? "Nota" : "Faltas"}
            </th>
            <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Assunto</th>
            <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {filtrados.map((r, i) => {
            const sel = selecionados.includes(r.id);
            const sincronizado = r.status === "sincronizado";
            return (
              <tr key={r.id} className={`transition-colors ${sel ? "bg-emerald-50" : i % 2 === 0 ? "bg-white" : "bg-gray-50/50"} hover:bg-emerald-50/60`}>
                <td className="px-3 py-3 text-center">
                  <input
                    type="checkbox"
                    checked={sel}
                    onChange={() => onToggle(r.id)}
                    className="rounded border-gray-300 text-[#1a7a6e] focus:ring-[#1a7a6e]"
                    aria-label={`Selecionar ${r.aluno}`}
                  />
                </td>
                <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">{r.aluno}</td>
                <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">{r.turma}</td>
                <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{r.disciplina}</td>
                <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{PERIODOS[r.trimestre] || r.trimestre}</td>
                <td className="px-4 py-3">
                  {tipo === "nota" ? (
                    <span className={`font-bold text-base ${
                      Number(r.valor) >= 7 ? "text-emerald-600" :
                      Number(r.valor) >= 5 ? "text-amber-600" : "text-red-600"
                    }`}>{r.valor}</span>
                  ) : (
                    <span className="font-bold text-gray-800">{r.faltas}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell max-w-[140px] truncate">{r.assunto || "—"}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                    sincronizado
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}>
                    {sincronizado ? <CheckCircleIcon className="w-3 h-3" aria-hidden="true" /> : <AlertCircleIcon className="w-3 h-3" aria-hidden="true" />}
                    {sincronizado ? "Sincronizado" : "Pendente"}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function IbutumySincronizar() {
  const [tipo, setTipo] = useState("nota");
  const [registros, setRegistros] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [selecionados, setSelecionados] = useState([]);
  const [turmaFiltro, setTurmaFiltro] = useState("");
  const [periodoFiltro, setPeriodoFiltro] = useState("");
  const [sincronizando, setSincronizando] = useState(false);
  const [msgSucesso, setMsgSucesso] = useState("");

  function carregar() {
    setCarregando(true);
    setSelecionados([]);
    const controller = new AbortController();
    pb.collection("lancamentos")
      .getList(1, 500, { filter: `tipo = "${tipo}"`, sort: "-created", signal: controller.signal })
      .then(r => setRegistros(r.items))
      .catch(err => { if (!err?.isAbort && err?.name !== "AbortError") console.error(err); })
      .finally(() => setCarregando(false));
    return controller;
  }

  useEffect(() => {
    const ctrl = carregar();
    return () => ctrl.abort();
  }, [tipo]);

  function toggleSel(id) {
    setSelecionados(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  }

  function toggleAll(lista, todosSel) {
    if (todosSel) {
      setSelecionados(s => s.filter(id => !lista.find(r => r.id === id)));
    } else {
      setSelecionados(s => [...new Set([...s, ...lista.map(r => r.id)])]);
    }
  }

  const filtrados = registros.filter(r =>
    (!turmaFiltro || r.turma === turmaFiltro) &&
    (!periodoFiltro || r.trimestre === periodoFiltro)
  );

  const pendentes = registros.filter(r => r.status !== "sincronizado").length;
  const sincronizados = registros.filter(r => r.status === "sincronizado").length;
  const selRegistros = registros.filter(r => selecionados.includes(r.id));

  async function marcarSincronizado() {
    if (selecionados.length === 0) return;
    setSincronizando(true);
    try {
      await Promise.all(selecionados.map(id => pb.collection("lancamentos").update(id, { status: "sincronizado" })));
      setMsgSucesso(`${selecionados.length} registro${selecionados.length > 1 ? "s" : ""} marcado${selecionados.length > 1 ? "s" : ""} como sincronizado${selecionados.length > 1 ? "s" : ""} com o Ibutumy.`);
      setSelecionados([]);
      carregar();
      setTimeout(() => setMsgSucesso(""), 5000);
    } finally {
      setSincronizando(false);
    }
  }

  function exportarCSV() {
    const lista = selecionados.length > 0 ? selRegistros : filtrados;
    const csv = gerarCSV(lista, tipo);
    const data = new Date().toLocaleDateString("pt-BR").replace(/\//g, "-");
    baixarCSV(csv, `iema-${tipo === "nota" ? "notas" : "frequencias"}-${data}.csv`);
  }

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">

      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <span>🔄</span> Sincronizar com Ibutumy
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Os dados preenchidos na intranet ficam prontos aqui — selecione e confirme no Ibutumy sem redigitar nada.
          </p>
        </div>
        <a
          href={IBUTUMY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1a7a6e] hover:bg-[#0d5c52] text-white text-sm font-semibold transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e]"
        >
          <ExternalLinkIcon className="w-4 h-4" aria-hidden="true" />
          Abrir Ibutumy
        </a>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <CardResumo label="Total de registros" valor={registros.length} cor="#374151" icon="📋" />
        <CardResumo label="Pendentes" valor={pendentes} cor="#d97706" icon="⏳" />
        <CardResumo label="Sincronizados" valor={sincronizados} cor="#059669" icon="✅" />
        <CardResumo label="Selecionados" valor={selecionados.length} cor="#1a7a6e" icon="☑️" />
      </div>

      {/* Mensagem de sucesso */}
      {msgSucesso && (
        <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 font-medium">
          <CheckCircleIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          {msgSucesso}
        </div>
      )}

      {/* Instruções */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
        <p className="text-sm font-semibold text-blue-800 mb-1">Como funciona</p>
        <ol className="text-xs text-blue-700 space-y-1 list-decimal list-inside">
          <li>Selecione os registros que deseja sincronizar na tabela abaixo.</li>
          <li>Clique em <strong>"Abrir Ibutumy"</strong> — o sistema abrirá com os dados prontos para conferir.</li>
          <li>Após confirmar no Ibutumy, volte aqui e clique em <strong>"Marcar como Sincronizado"</strong>.</li>
          <li>Ou exporte em planilha para importar diretamente no sistema oficial.</li>
        </ol>
      </div>

      {/* Controles */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        {/* Tipo */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200 shrink-0">
          {[{ id: "nota", label: "Notas", icon: <ClipboardListIcon className="w-4 h-4" aria-hidden="true" /> },
            { id: "frequencia", label: "Frequências", icon: <UserCheckIcon className="w-4 h-4" aria-hidden="true" /> }].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTipo(t.id)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1a7a6e] ${tipo === t.id ? "bg-[#1a7a6e] text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-2">
          <select
            value={turmaFiltro}
            onChange={e => setTurmaFiltro(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1a7a6e]/40"
            aria-label="Filtrar por turma"
          >
            <option value="">Todas as turmas</option>
            {TURMAS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select
            value={periodoFiltro}
            onChange={e => setPeriodoFiltro(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1a7a6e]/40"
            aria-label="Filtrar por período"
          >
            <option value="">Todos os períodos</option>
            <optgroup label="1º Semestre">
              <option value="1">1º Período</option>
              <option value="2">2º Período</option>
            </optgroup>
            <optgroup label="2º Semestre">
              <option value="3">3º Período</option>
              <option value="4">4º Período</option>
            </optgroup>
          </select>
          <button
            type="button"
            onClick={carregar}
            disabled={carregando}
            className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:text-[#1a7a6e] hover:border-[#1a7a6e] transition-colors disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e]"
            aria-label="Atualizar"
          >
            <RefreshCwIcon className={`w-4 h-4 ${carregando ? "animate-spin" : ""}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Ações para selecionados */}
      {selecionados.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center px-4 py-3 bg-[#1a7a6e]/5 border border-[#1a7a6e]/20 rounded-xl">
          <span className="text-sm font-semibold text-[#1a7a6e]">{selecionados.length} selecionado{selecionados.length > 1 ? "s" : ""}</span>
          <div className="flex gap-2 ml-auto">
            <button
              type="button"
              onClick={exportarCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e]"
            >
              <DownloadIcon className="w-3.5 h-3.5" aria-hidden="true" /> Exportar planilha
            </button>
            <a
              href={IBUTUMY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1a7a6e] bg-[#1a7a6e]/10 text-sm font-medium text-[#1a7a6e] hover:bg-[#1a7a6e]/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e]"
            >
              <ExternalLinkIcon className="w-3.5 h-3.5" aria-hidden="true" /> Abrir no Ibutumy
            </a>
            <button
              type="button"
              onClick={marcarSincronizado}
              disabled={sincronizando}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <CheckCircleIcon className="w-3.5 h-3.5" aria-hidden="true" />
              {sincronizando ? "Salvando..." : "Marcar como Sincronizado"}
            </button>
          </div>
        </div>
      )}

      {/* Exportar tudo */}
      {selecionados.length === 0 && filtrados.length > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={exportarCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e]"
          >
            <DownloadIcon className="w-3.5 h-3.5" aria-hidden="true" /> Exportar todos em planilha
          </button>
        </div>
      )}

      {/* Tabela */}
      {carregando ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm gap-2">
          <span className="w-4 h-4 border-2 border-gray-200 border-t-[#1a7a6e] rounded-full animate-spin" aria-hidden="true" />
          Carregando registros...
        </div>
      ) : (
        <TabelaSincronizacao
          registros={registros}
          tipo={tipo}
          turmaFiltro={turmaFiltro}
          periodoFiltro={periodoFiltro}
          selecionados={selecionados}
          onToggle={toggleSel}
          onToggleAll={toggleAll}
        />
      )}
    </div>
  );
}
