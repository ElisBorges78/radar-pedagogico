import { useState } from "react";
import ArrowLeftIcon from "icon:arrow-left";
import ExternalLinkIcon from "icon:external-link";
import ShieldIcon from "icon:shield";
import MonitorIcon from "icon:monitor";
import BookOpenIcon from "icon:book-open";
import UsersIcon from "icon:users";
import ClipboardListIcon from "icon:clipboard-list";
import BarChart2Icon from "icon:bar-chart-2";
import RefreshCwIcon from "icon:refresh-cw";
import IbutumySincronizar from "./IbutumySincronizar";

const IBUTUMY_URL = "https://ibutumy.iema.ma.gov.br/login#";

const ACESSOS_RAPIDOS = [
  { label: "Lançar Frequência", descricao: "Registre a presença dos alunos", icon: <UsersIcon className="w-5 h-5" aria-hidden="true" />, cor: "from-blue-600 to-blue-700" },
  { label: "Lançar Notas", descricao: "Insira as avaliações do trimestre", icon: <ClipboardListIcon className="w-5 h-5" aria-hidden="true" />, cor: "from-emerald-600 to-emerald-700" },
  { label: "Diário de Classe", descricao: "Acompanhe o diário eletrônico", icon: <BookOpenIcon className="w-5 h-5" aria-hidden="true" />, cor: "from-violet-600 to-violet-700" },
  { label: "Relatórios", descricao: "Consulte relatórios e históricos", icon: <BarChart2Icon className="w-5 h-5" aria-hidden="true" />, cor: "from-amber-600 to-amber-700" },
];

const ABAS = [
  { id: "acesso", label: "Acesso ao Ibutumy" },
  { id: "sincronizar", label: "Sincronizar dados da Intranet" },
];

export default function IbutumyLogin({ onVoltar }) {
  const [aba, setAba] = useState("acesso");

  return (
    <div className="flex flex-col gap-4">
      {/* Botão voltar */}
      <div className="px-4 pt-2">
        <button
          type="button"
          onClick={onVoltar}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#1a7a6e] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] rounded-lg px-1 py-1"
        >
          <ArrowLeftIcon className="w-4 h-4" aria-hidden="true" />
          Voltar ao Dashboard
        </button>
      </div>

      {/* Abas */}
      <div className="border-b border-gray-200 px-4" role="tablist" aria-label="Seções do Ibutumy">
        {ABAS.map(a => (
          <button
            key={a.id}
            role="tab"
            type="button"
            aria-selected={aba === a.id}
            onClick={() => setAba(a.id)}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors mr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] rounded-t-lg ${
              aba === a.id
                ? "border-[#1a7a6e] text-[#1a7a6e] bg-[#1a7a6e]/5"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            {a.id === "sincronizar" && <RefreshCwIcon className="w-3.5 h-3.5 inline mr-1.5" aria-hidden="true" />}
            {a.label}
          </button>
        ))}
      </div>

      {/* Conteúdo das abas */}
      {aba === "acesso" && (
        <div className="flex flex-col items-center px-4 pb-8 gap-6">
          {/* Card principal */}
          <div className="w-full max-w-2xl bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Cabeçalho do card */}
            <div className="px-8 py-8 flex flex-col items-center text-center gap-3" style={{ background: "linear-gradient(135deg, #0d5c52 0%, #1a7a6e 100%)" }}>
              <div className="w-16 h-16 bg-white/15 rounded-2xl flex items-center justify-center mb-1">
                <MonitorIcon className="w-8 h-8 text-white" aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Ibutumy</h1>
              <p className="text-white/70 text-sm max-w-sm">Portal Acadêmico oficial do IEMA — lançamento de notas, frequências e diário de classe.</p>
            </div>

            {/* Corpo */}
            <div className="px-8 py-8 flex flex-col gap-6">
              {/* Botão de acesso */}
              <a
                href={IBUTUMY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full py-4 text-white text-base font-bold rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] shadow-lg"
                style={{ background: "linear-gradient(135deg, #0d5c52 0%, #1a7a6e 100%)" }}
              >
                <ExternalLinkIcon className="w-5 h-5" aria-hidden="true" />
                Acessar o Ibutumy
              </a>

              <p className="flex items-center justify-center gap-1.5 text-xs text-gray-500 text-center">
                <ShieldIcon className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
                Você será levado ao sistema oficial seguro do IEMA
              </p>

              {/* Acessos rápidos */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">O que você pode fazer no Ibutumy</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ACESSOS_RAPIDOS.map(item => (
                    <a
                      key={item.label}
                      href={IBUTUMY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-4 bg-gray-50 border border-gray-200 rounded-xl hover:border-[#1a7a6e]/40 hover:bg-[#1a7a6e]/5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] group"
                    >
                      <span className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.cor} flex items-center justify-center text-white shrink-0`}>
                        {item.icon}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-gray-800 group-hover:text-[#1a7a6e] transition-colors">{item.label}</p>
                        <p className="text-xs text-gray-500">{item.descricao}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Dica sincronização */}
              <div className="bg-[#1a7a6e]/5 border border-[#1a7a6e]/20 rounded-xl px-4 py-3 flex items-start gap-3">
                <RefreshCwIcon className="w-4 h-4 text-[#1a7a6e] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#1a7a6e]">Dados já preenchidos na intranet?</p>
                  <p className="text-xs text-gray-600 mt-0.5">Clique na aba <strong>"Sincronizar dados da Intranet"</strong> acima para ver tudo organizado e pronto para confirmar no Ibutumy — sem redigitar nada.</p>
                </div>
              </div>

              {/* Ajuda */}
              <div className="border-t border-gray-200 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs text-gray-500 text-center sm:text-left">Dificuldade para entrar? Fale com o suporte da unidade.</p>
                <button
                  type="button"
                  onClick={onVoltar}
                  className="text-xs text-[#1a7a6e] hover:underline shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] rounded"
                >
                  Abrir chamado de TI
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {aba === "sincronizar" && (
        <IbutumySincronizar />
      )}
    </div>
  );
}
