import { useState } from "react";
import { pb } from "./lib/pb";
import XIcon from "icon:x";
import LifeBuoyIcon from "icon:life-buoy";
import CheckCircleIcon from "icon:check-circle";
import AlertCircleIcon from "icon:alert-circle";

const TIPOS = [
  "Computador/Hardware",
  "Internet/Rede",
  "Sistema/Software",
  "Impressora",
  "Projetor",
  "Outros",
];

function Campo({ label, htmlFor, erro, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
        {label}
      </label>
      {children}
      {erro && (
        <p role="alert" className="text-xs text-red-400 flex items-center gap-1">
          <AlertCircleIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {erro}
        </p>
      )}
    </div>
  );
}

export default function ChamadoModal({ onFechar }) {
  const usuario = pb.authStore.record;
  const [form, setForm] = useState({
    tipo: "",
    descricao: "",
    local: "",
  });
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [erroGeral, setErroGeral] = useState("");

  function set(k, v) {
    setForm(f => ({ ...f, [k]: v }));
    setErros(e => ({ ...e, [k]: "" }));
    setErroGeral("");
  }

  const inputCls = (k) =>
    `w-full px-3 py-2.5 bg-gray-50 border rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-iema-blue transition-colors ${erros[k] ? "border-red-400/60" : "border-gray-200 focus:border-iema-accent/50"}`;

  async function handleSubmit(e) {
    e.preventDefault();
    const err = {};
    if (!form.tipo) err.tipo = "Selecione o tipo de problema";
    if (!form.descricao.trim()) err.descricao = "Descreva o problema";
    if (Object.keys(err).length) { setErros(err); return; }

    setEnviando(true);
    try {
      await pb.collection("chamados").create({
        solicitante: usuario?.nome || usuario?.email || "Usuário",
        cargo: usuario?.cargo || "",
        tipo: form.tipo,
        descricao: form.descricao.trim(),
        local: form.local.trim(),
        status: "Aberto",
      });
      setSucesso(true);
    } catch {
      setErroGeral("Não foi possível abrir o chamado. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Abrir chamado de suporte"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onFechar}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <LifeBuoyIcon className="w-4 h-4 text-iema-accent" aria-hidden="true" />
            <h2 className="text-sm font-bold text-gray-800">Abrir Chamado de Suporte</h2>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
            aria-label="Fechar"
          >
            <XIcon className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Conteúdo */}
        <div className="px-5 py-5">
          {sucesso ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-500/15 flex items-center justify-center">
                <CheckCircleIcon className="w-7 h-7 text-emerald-400" aria-hidden="true" />
              </div>
              <div>
                <p className="text-base font-bold text-gray-800 mb-1">Chamado aberto!</p>
                <p className="text-xs text-gray-500">Seu chamado foi registrado e será atendido em breve pelo suporte técnico.</p>
              </div>
              <button
                type="button"
                onClick={onFechar}
                className="px-5 py-2 bg-iema-blue hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
              >
                Fechar
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              {/* Solicitante (somente leitura) */}
              <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-500">
                Solicitante: <span className="text-gray-800 font-medium">{usuario?.nome || usuario?.email}</span>
                {usuario?.cargo && <span className="ml-2 text-gray-500">— {usuario.cargo}</span>}
              </div>

              <Campo label="Tipo de problema" htmlFor="ch-tipo" erro={erros.tipo}>
                <select id="ch-tipo" value={form.tipo} onChange={e => set("tipo", e.target.value)} className={inputCls("tipo")}>
                  <option value="">Selecione...</option>
                  {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </Campo>

              <Campo label="Local / Sala" htmlFor="ch-local" erro={erros.local}>
                <input
                  id="ch-local"
                  type="text"
                  value={form.local}
                  onChange={e => set("local", e.target.value)}
                  placeholder="Ex: Sala 102, Laboratório de Informática"
                  className={inputCls("local")}
                />
              </Campo>

              <Campo label="Descrição do problema" htmlFor="ch-desc" erro={erros.descricao}>
                <textarea
                  id="ch-desc"
                  value={form.descricao}
                  onChange={e => set("descricao", e.target.value)}
                  placeholder="Descreva o que está acontecendo..."
                  rows={4}
                  className={`${inputCls("descricao")} resize-none`}
                />
              </Campo>

              {erroGeral && (
                <div role="alert" className="flex items-start gap-2 px-3 py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                  <AlertCircleIcon className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  {erroGeral}
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={onFechar}
                  className="flex-1 py-2.5 border border-gray-200 hover:border-gray-200 text-gray-500 hover:text-gray-800 text-sm font-semibold rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={enviando}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-iema-blue hover:bg-blue-600 disabled:opacity-50 text-gray-800 text-sm font-bold rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
                >
                  <LifeBuoyIcon className="w-4 h-4" aria-hidden="true" />
                  {enviando ? "Enviando..." : "Abrir Chamado"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
