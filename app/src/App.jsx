import { useState, useEffect, useRef } from "react";
import AuthGate from "./AuthGate";
import ChamadoModal from "./ChamadoModal";
import GestaoTab from "./GestaoTab";
import PaginaSimples from "./components/PaginaSimples";
import InstalarApp from "./components/InstalarApp";
import { pb } from "./lib/pb";
import LancamentosTab from "./LancamentosTab";
import InstrumentaisTab from "./InstrumentaisTab";
import RegistroAulaTab from "./RegistroAulaTab";
import IbutumyLogin from "./IbutumyLogin";
import { iniciarListenerSync, totalPendente } from "./lib/syncQueue";
import WifiOffIcon from "icon:wifi-off";
import WifiIcon from "icon:wifi";
import BellIcon from "icon:bell";
import SearchIcon from "icon:search";
import LogOutIcon from "icon:log-out";
import ChevronDownIcon from "icon:chevron-down";
import XIcon from "icon:x";
import MenuIcon from "icon:menu";
import AlertCircleIcon from "icon:alert-circle";

const AVISOS = [
  { id: 1, urgente: true,  titulo: "Prazo de lançamento de notas", texto: "O período de lançamento do 3º bimestre encerra em 01/10. Acesse o Ibutumy para registrar as frequências.", data: "28/09/2026", publicoPor: "Secretaria" },
  { id: 2, urgente: false, titulo: "Reunião pedagógica nesta sexta", texto: "Reunião de planejamento pedagógico às 14h no auditório principal. Presença obrigatória para todos os docentes.", data: "27/09/2026", publicoPor: "Direção" },
  { id: 3, urgente: false, titulo: "Manutenção nos laboratórios", texto: "Os laboratórios de informática estarão em manutenção nos dias 30/09 e 01/10. Reserve outros espaços.", data: "26/09/2026", publicoPor: "TI" },
];

const AGENDA = [
  { data: "01/10", evento: "Fechamento de notas – 3º Período", tipo: "prazo" },
  { data: "03/10", evento: "Conselho de Classe", tipo: "reuniao" },
  { data: "10/10", evento: "Feira de Ciências do IEMA", tipo: "evento" },
  { data: "15/10", evento: "Dia do Professor — Sem aulas", tipo: "feriado" },
  { data: "20/10", evento: "Início do período de matrículas", tipo: "prazo" },
];

// ── Módulos do dashboard (estilo Ibutumy) ───────────────────────────────────
const MODULOS = [
  { id: "recredenciamento",  label: "Recredenciamento",           emoji: "🪪", pagina: "recredenciamento" },
  { id: "registrar-aula",    label: "Registrar Aula/Avaliação",   emoji: "📝", pagina: "lancamentos" },
  { id: "diarios",           label: "Meus Diários de Classe",     emoji: "📔", pagina: "lancamentos" },
  { id: "relatorio-tecnico", label: "Relatório Técnico Mensal",   emoji: "📊", pagina: "relatorio" },
  { id: "carga-horaria",     label: "Carga Horária de Aulas",     emoji: "🕐", pagina: "carga-horaria" },
  { id: "freq-notas",        label: "Relatórios Frequência/Notas",emoji: "📈", pagina: "lancamentos" },
  { id: "estudantes",        label: "Estudantes Matriculados",    emoji: "👥", pagina: "estudantes" },
  { id: "apostilas",         label: "Apostilas",                  emoji: "📚", pagina: "apostilas" },
  { id: "emprestimos",       label: "Meus Empréstimos",           emoji: "📋", pagina: "emprestimos" },
  { id: "meus-dados",        label: "Atualizar Meus Dados",       emoji: "✏️", pagina: "meus-dados" },
  { id: "instrumentais",     label: "Instrumentais",              emoji: "📄", pagina: "instrumentais" },
  { id: "chamados",          label: "Chamados de Suporte",        emoji: "🛠️", pagina: "chamado" },
  { id: "ajuda",             label: "Ajuda",                      emoji: "❓", pagina: "ajuda" },
  { id: "ibutumy",           label: "Acessar Ibutumy",            emoji: "🏛️", pagina: "ibutumy" },
];

// ── Menu Principal mega-dropdown ─────────────────────────────────────────────
const MENU_PRINCIPAL = [
  {
    categoria: "Estudantes",
    itens: ["Estudantes Matriculados", "Estudantes Classificados"],
  },
  {
    categoria: "Servidores",
    itens: ["Bolsa Formação", "Folha Individual de Frequência"],
  },
  {
    categoria: "Unidade",
    itens: ["Turmas", "Carômetro Alunos", "Carômetro Servidores", "Períodos", "Eventos"],
  },
  {
    categoria: "Acadêmico",
    itens: ["Registrar Aula", "Diários de Classe", "Registrar Visita Técnica", "Horários", "Apostilas", "Instrumentais"],
  },
  {
    categoria: "Institucional",
    itens: ["Unidades", "Matrizes Curriculares", "Cursos", "Componentes Curriculares", "Horários Institucionais"],
  },
  {
    categoria: "Serviços",
    itens: ["Chamados", "Chamados Pendentes"],
  },
  {
    categoria: "Sistema",
    itens: ["Início", "Alterar Senha", "Alterar Meus Dados", "Manuais e Documentação", "Sair"],
  },
];

// ── Menu Relatórios mega-dropdown ─────────────────────────────────────────────
const MENU_RELATORIOS = [
  {
    categoria: "Estudantes",
    itens: ["Frequência/Notas dos Estudantes", "Quantitativo de Estudantes", "Relação de Estudantes por Turma", "Rascunhos para Diário de Classe", "Dados Biomédicos"],
  },
  {
    categoria: "Acadêmicos",
    itens: ["Carga Horária de Aulas", "Indicadores"],
  },
  {
    categoria: "Servidores",
    itens: ["Avaliação de Desempenho - Bolsa For.", "TERMO ADITIVO DE PRAZO E VALOR", "Termo de Renovação de Bolsa"],
  },
  {
    categoria: "Unidades",
    itens: ["Cursos por Unidade", "Vagas Disponíveis"],
  },
];

// ── Módulo card ──────────────────────────────────────────────────────────────
function ModuloCard({ modulo, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(modulo)}
      className="flex flex-col items-center justify-center gap-3 p-6 bg-white rounded-2xl border border-gray-100 hover:border-[#1a7a6e]/30 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] min-h-[130px]"
    >
      <span className="text-4xl group-hover:scale-110 transition-transform duration-200" role="img" aria-hidden="true">{modulo.emoji}</span>
      <span className="text-xs font-semibold text-gray-700 text-center leading-snug group-hover:text-[#1a7a6e] transition-colors">{modulo.label}</span>
    </button>
  );
}

// ── Mega dropdown ─────────────────────────────────────────────────────────────
function MegaMenu({ grupos, onFechar, onNavegar }) {
  return (
    <div className="absolute left-0 top-full mt-1 w-[860px] max-w-[95vw] bg-white border border-gray-200 rounded-2xl shadow-2xl z-50 p-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {grupos.map(grupo => (
          <div key={grupo.categoria}>
            <h3 className="text-sm font-bold text-[#1a7a6e] mb-2 pb-1 border-b border-gray-100">{grupo.categoria}</h3>
            <ul className="flex flex-col gap-1">
              {grupo.itens.map(item => (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => { onFechar(); onNavegar(item); }}
                    className="text-sm text-gray-600 hover:text-[#1a7a6e] text-left w-full py-0.5 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1a7a6e] rounded"
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── App ──────────────────────────────────────────────────────────────────────
function App() {
  const [autenticado, setAutenticado] = useState(() => pb.authStore.isValid);
  const [modalChamado, setModalChamado] = useState(false);
  const [pagina, setPagina] = useState("dashboard");
  const [busca, setBusca] = useState("");
  const [painelNotif, setPainelNotif] = useState(false);
  const [menuAberto, setMenuAberto] = useState(null); // 'principal' | 'relatorios' | null
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lidas, setLidas] = useState([]);
  const notifRef = useRef(null);
  const menuRef = useRef(null);
  const notificacoes = AVISOS.filter(a => !lidas.includes(a.id)).length;
  const [online, setOnline] = useState(() => navigator.onLine);
  const [aviso, setAviso] = useState(null);
  const [pendentes, setPendentes] = useState(() => totalPendente());
  const [hora, setHora] = useState(() =>
    new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  );

  const user = pb.authStore.record;
  const nomeUsuario = user?.nome || user?.name || "Usuário";
  const cargoUsuario = user?.cargo || "Professor";
  const isGestor = cargoUsuario === "Diretor" || cargoUsuario === "Coordenador";

  useEffect(() => {
    const t = setInterval(() => {
      setHora(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
    }, 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    const limpar = iniciarListenerSync(({ enviados }) => {
      setPendentes(totalPendente());
      setAviso(`${enviados} lançamento${enviados > 1 ? "s" : ""} sincronizado${enviados > 1 ? "s" : ""} com sucesso.`);
      setTimeout(() => setAviso(null), 5000);
    });
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); limpar(); };
  }, []);

  useEffect(() => {
    const fn = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setPainelNotif(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  useEffect(() => {
    const fn = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuAberto(null);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const navegar = (destino) => {
    const mapa = {
      "Registrar Aula": "lancamentos",
      "Diários de Classe": "lancamentos",
      "Registrar Visita Técnica": "relatorio",
      "Instrumentais": "instrumentais",
      "Chamados": "chamado",
      "Chamados Pendentes": "chamado",
      "Frequência/Notas dos Estudantes": "lancamentos",
      "Relação de Estudantes por Turma": "lancamentos",
      "Rascunhos para Diário de Classe": "lancamentos",
      "Carga Horária de Aulas": "carga-horaria",
      "Estudantes Matriculados": "estudantes",
      "Estudantes Classificados": "estudantes",
      "Quantitativo de Estudantes": "estudantes",
      "Apostilas": "apostilas",
      "Meus Empréstimos": "emprestimos",
      "Atualizar Meus Dados": "meus-dados",
      "Alterar Meus Dados": "meus-dados",
      "Alterar Senha": "alterar-senha",
      "Manuais e Documentação": "manuais",
      "Turmas": "turmas",
      "Eventos": "eventos",
      "Horários": "horarios",
      "Horários Institucionais": "horarios",
      "Bolsa Formação": "bolsa-formacao",
      "Folha Individual de Frequência": "folha-frequencia",
      "Indicadores": "relatorio",
      "Início": "dashboard",
      "Sair": "__sair__",
    };
    if (mapa[destino] === "__sair__") { pb.authStore.clear(); setAutenticado(false); return; }
    if (mapa[destino] === "dashboard") { setPagina("dashboard"); setMenuAberto(null); return; }
    if (mapa[destino]) { setPagina(mapa[destino]); setMenuAberto(null); return; }
    setPagina("dashboard");
  };

  const handleModulo = (modulo) => {
    if (modulo.pagina === "chamado") { setModalChamado(true); return; }
    if (modulo.pagina) { setPagina(modulo.pagina); return; }
    // módulos sem página ainda — mostrar dashboard
    setPagina("dashboard");
  };

  if (!autenticado) return <AuthGate onEntrar={() => setAutenticado(true)} />;

  const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const hojeFormatado = hoje.charAt(0).toUpperCase() + hoje.slice(1);

  return (
    <div className="min-h-screen bg-gray-50 font-body text-gray-800" style={{ fontFamily: "'Poppins', system-ui, sans-serif" }}>

      {/* Status banners */}
      {!online && (
        <div role="status" aria-live="polite" className="fixed top-0 inset-x-0 z-[70] flex items-center justify-center gap-2 px-4 py-2 bg-yellow-400 text-yellow-900 text-xs font-semibold">
          <WifiOffIcon className="w-3.5 h-3.5" aria-hidden="true" />
          Sem conexão — os lançamentos serão salvos e enviados automaticamente quando a internet voltar.
          {pendentes > 0 && <span className="ml-1 px-1.5 py-0.5 bg-yellow-900/20 rounded-full">{pendentes} pendente{pendentes > 1 ? "s" : ""}</span>}
        </div>
      )}
      {aviso && (
        <div role="status" aria-live="polite" className="fixed top-0 inset-x-0 z-[70] flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white text-xs font-semibold">
          <WifiIcon className="w-3.5 h-3.5" aria-hidden="true" />
          {aviso}
        </div>
      )}

      {/* ── HEADER ── */}
      <header className="sticky top-0 z-50">
        {/* Barra de identidade (teal escuro com padrão geométrico) */}
        <div
          className="relative"
          style={{
            background: "linear-gradient(135deg, #0d5c52 0%, #1a7a6e 50%, #0d5c52 100%)",
          }}
        >
          {/* Padrão geométrico igual ao Ibutumy */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-20 overflow-hidden pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpath d='M20 0 L40 20 L20 40 L0 20 Z' fill='none' stroke='%23ffffff' stroke-width='0.8'/%3E%3C/svg%3E")`,
              backgroundSize: "40px 40px",
            }}
          />
          <div className="relative max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4 h-[68px]">
              {/* Mobile hamburger */}
              <button
                type="button"
                onClick={() => setMobileOpen(o => !o)}
                className="lg:hidden p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Abrir menu"
              >
                <MenuIcon className="w-5 h-5" aria-hidden="true" />
              </button>

              {/* Logo */}
              <div className="flex items-center gap-3 shrink-0">
                <img
                  src="/static/logo-iema.png"
                  alt="Logo IEMA — Instituto de Educação, Ciência e Tecnologia do Maranhão"
                  className="w-12 h-12 rounded-xl object-contain bg-white p-1"
                />
                <div>
                  <p className="font-bold text-white text-lg leading-none tracking-tight" style={{ fontFamily: "'Poppins', sans-serif", letterSpacing: "0.04em" }}>
                    INTRANET IEMA
                  </p>
                  <p className="text-white/60 text-[10px] leading-none mt-0.5">Portal Escolar Interno</p>
                </div>
              </div>

              {/* Busca */}
              <div className="flex-1 max-w-md mx-auto hidden md:block">
                <label htmlFor="busca-global" className="sr-only">Pesquisar na intranet</label>
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/40" aria-hidden="true" />
                  <input
                    id="busca-global"
                    type="search"
                    value={busca}
                    onChange={e => setBusca(e.target.value)}
                    placeholder="Pesquisar..."
                    className="w-full bg-white/10 border border-white/20 rounded-full pl-9 pr-4 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/40 transition-all"
                  />
                </div>
              </div>

              {/* Ações */}
              <div className="flex items-center gap-2 ml-auto shrink-0">
                {/* Sub-barra de usuário */}
                <div className="hidden sm:flex items-center gap-2 text-white/80 text-xs">
                  <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center font-bold text-white text-sm">
                    {nomeUsuario.charAt(0).toUpperCase()}
                  </span>
                  <span className="font-semibold">{nomeUsuario}</span>
                  <span className="text-white/50">·</span>
                  <span className="text-white/60">{cargoUsuario} — IEMA Pleno</span>
                </div>

                {/* Notificações */}
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setPainelNotif(v => !v); setMenuAberto(null); }}
                    className="relative p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    aria-label={`${notificacoes} notificações`}
                    aria-expanded={painelNotif}
                  >
                    <BellIcon className="w-[18px] h-[18px]" aria-hidden="true" />
                    {notificacoes > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-yellow-400 rounded-full" aria-hidden="true" />
                    )}
                  </button>
                  {painelNotif && (
                    <div role="dialog" aria-label="Notificações" className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white border border-gray-200 rounded-2xl shadow-2xl z-[200] overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                          <BellIcon className="w-4 h-4 text-[#1a7a6e]" aria-hidden="true" />
                          <span className="text-sm font-semibold text-gray-800">Notificações</span>
                          {notificacoes > 0 && <span className="px-1.5 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">{notificacoes}</span>}
                        </div>
                        <div className="flex items-center gap-2">
                          {notificacoes > 0 && (
                            <button type="button" onClick={() => setLidas(AVISOS.map(a => a.id))} className="text-xs text-[#1a7a6e] hover:underline">Marcar todas como lidas</button>
                          )}
                          <button type="button" onClick={() => setPainelNotif(false)} className="p-1 rounded-lg hover:bg-gray-100 text-gray-400" aria-label="Fechar">
                            <XIcon className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <ul className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
                        {AVISOS.map(av => {
                          const lida = lidas.includes(av.id);
                          return (
                            <li key={av.id} className={`flex gap-3 px-4 py-3 ${lida ? "opacity-50" : ""}`}>
                              <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${av.urgente ? "bg-red-500" : "bg-[#1a7a6e]"} ${lida ? "opacity-0" : ""}`} aria-hidden="true" />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-gray-800 truncate">{av.titulo}</p>
                                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{av.texto}</p>
                                <div className="flex items-center justify-between mt-1.5">
                                  <span className="text-[10px] text-gray-400">{av.publicoPor} · {av.data}</span>
                                  {!lida && (
                                    <button type="button" onClick={() => setLidas(l => [...l, av.id])} className="text-[10px] text-[#1a7a6e] hover:underline">Marcar como lida</button>
                                  )}
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                      <div className="px-4 py-2.5 border-t border-gray-100 text-center">
                        <button type="button" onClick={() => setPainelNotif(false)} className="text-xs text-[#1a7a6e] hover:underline">Ver mural completo</button>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => { pb.authStore.clear(); setAutenticado(false); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label="Sair da intranet"
                >
                  <LogOutIcon className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">SAIR</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Barra de navegação (segunda linha) ── */}
        <div className="bg-white border-b border-gray-200 shadow-sm" ref={menuRef}>
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Menu principal" className="hidden lg:flex items-center gap-1 h-12">
              {/* Início */}
              <button
                type="button"
                onClick={() => { setPagina("dashboard"); setMenuAberto(null); }}
                aria-current={pagina === "dashboard" ? "page" : undefined}
                className={`px-5 py-2 text-sm font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] ${pagina === "dashboard" ? "bg-[#1a7a6e] text-white" : "text-gray-600 hover:text-[#1a7a6e] hover:bg-[#1a7a6e]/5"}`}
              >
                Início
              </button>

              {/* Menu Principal */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuAberto(m => m === "principal" ? null : "principal")}
                  aria-expanded={menuAberto === "principal"}
                  aria-haspopup="menu"
                  className={`flex items-center gap-1.5 px-5 py-2 text-sm font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] ${menuAberto === "principal" ? "bg-[#1a7a6e] text-white" : "text-gray-600 hover:text-[#1a7a6e] hover:bg-[#1a7a6e]/5"}`}
                >
                  Menu Principal
                  <ChevronDownIcon className={`w-4 h-4 transition-transform ${menuAberto === "principal" ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {menuAberto === "principal" && (
                  <MegaMenu grupos={MENU_PRINCIPAL} onFechar={() => setMenuAberto(null)} onNavegar={navegar} />
                )}
              </div>

              {/* Relatórios */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuAberto(m => m === "relatorios" ? null : "relatorios")}
                  aria-expanded={menuAberto === "relatorios"}
                  aria-haspopup="menu"
                  className={`flex items-center gap-1.5 px-5 py-2 text-sm font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] ${menuAberto === "relatorios" ? "bg-[#1a7a6e] text-white" : "text-gray-600 hover:text-[#1a7a6e] hover:bg-[#1a7a6e]/5"}`}
                >
                  Relatórios
                  <ChevronDownIcon className={`w-4 h-4 transition-transform ${menuAberto === "relatorios" ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {menuAberto === "relatorios" && (
                  <MegaMenu grupos={MENU_RELATORIOS} onFechar={() => setMenuAberto(null)} onNavegar={navegar} />
                )}
              </div>

              {/* Registro de Aulas */}
              <button
                type="button"
                onClick={() => { setPagina("registrar-aula"); setMenuAberto(null); }}
                aria-current={pagina === "registrar-aula" ? "page" : undefined}
                className={`px-5 py-2 text-sm font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] ${pagina === "registrar-aula" ? "bg-[#1a7a6e] text-white" : "text-gray-600 hover:text-[#1a7a6e] hover:bg-[#1a7a6e]/5"}`}
              >
                Registro de Aulas
              </button>

              {/* Lançamentos */}
              <button
                type="button"
                onClick={() => { setPagina("lancamentos"); setMenuAberto(null); }}
                aria-current={pagina === "lancamentos" ? "page" : undefined}
                className={`px-5 py-2 text-sm font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] ${pagina === "lancamentos" ? "bg-[#1a7a6e] text-white" : "text-gray-600 hover:text-[#1a7a6e] hover:bg-[#1a7a6e]/5"}`}
              >
                Lançamentos
              </button>

              {/* Instrumentais */}
              <button
                type="button"
                onClick={() => { setPagina("instrumentais"); setMenuAberto(null); }}
                aria-current={pagina === "instrumentais" ? "page" : undefined}
                className={`px-5 py-2 text-sm font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] ${pagina === "instrumentais" ? "bg-[#1a7a6e] text-white" : "text-gray-600 hover:text-[#1a7a6e] hover:bg-[#1a7a6e]/5"}`}
              >
                Instrumentais
              </button>

              {/* Ibutumy */}
              <button
                type="button"
                onClick={() => { setPagina("ibutumy"); setMenuAberto(null); }}
                aria-current={pagina === "ibutumy" ? "page" : undefined}
                className={`px-5 py-2 text-sm font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] ${pagina === "ibutumy" ? "bg-[#1a7a6e] text-white" : "text-gray-600 hover:text-[#1a7a6e] hover:bg-[#1a7a6e]/5"}`}
              >
                Ibutumy
              </button>

              {/* Gestão (só gestor) */}
              {isGestor && (
                <button
                  type="button"
                  onClick={() => { setPagina("gestao"); setMenuAberto(null); }}
                  aria-current={pagina === "gestao" ? "page" : undefined}
                  className={`px-5 py-2 text-sm font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] ${pagina === "gestao" ? "bg-[#1a7a6e] text-white" : "text-gray-600 hover:text-[#1a7a6e] hover:bg-[#1a7a6e]/5"}`}
                >
                  Gestão
                </button>
              )}

              {/* Data e hora */}
              <div className="ml-auto text-xs text-gray-400 font-medium">{hora}</div>
            </nav>

            {/* Mobile nav */}
            {mobileOpen && (
              <nav aria-label="Menu mobile" className="lg:hidden py-3 flex flex-col gap-1 border-t border-gray-100">
                {[
                  { id: "dashboard", label: "Início" },
                  { id: "registrar-aula", label: "Registro de Aulas" },
                  { id: "lancamentos", label: "Lançamentos" },
                  { id: "instrumentais", label: "Instrumentais" },
                  { id: "ibutumy", label: "Ibutumy" },
                  ...(isGestor ? [{ id: "gestao", label: "Gestão" }] : []),
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => { setPagina(item.id); setMobileOpen(false); }}
                    aria-current={pagina === item.id ? "page" : undefined}
                    className={`px-4 py-2.5 text-sm font-semibold rounded-xl text-left transition-colors ${pagina === item.id ? "bg-[#1a7a6e] text-white" : "text-gray-600 hover:bg-gray-100"}`}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => { setModalChamado(true); setMobileOpen(false); }}
                  className="px-4 py-2.5 text-sm font-semibold rounded-xl text-left text-gray-600 hover:bg-gray-100"
                >
                  Abrir Chamado de TI
                </button>
              </nav>
            )}
          </div>
        </div>
      </header>

      {/* ── CONTEÚDO ── */}
      <main id="conteudo-principal" className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {pagina === "registrar-aula" && <RegistroAulaTab />}
        {pagina === "lancamentos" && <LancamentosTab />}
        {pagina === "instrumentais" && <InstrumentaisTab />}
        {pagina === "ibutumy" && <IbutumyLogin onVoltar={() => setPagina("dashboard")} />}
        {pagina === "gestao" && <GestaoTab />}
        {["recredenciamento","carga-horaria","estudantes","apostilas","emprestimos","meus-dados","ajuda","relatorio","turmas","eventos","horarios","alterar-senha","manuais","bolsa-formacao","folha-frequencia"].includes(pagina) && (
          <PaginaSimples id={pagina} />
        )}

        {pagina === "dashboard" && (
          <div className="flex flex-col gap-6">

            {/* Barra de avisos urgentes */}
            {AVISOS.filter(a => a.urgente && !lidas.includes(a.id)).length > 0 && (
              <div className="flex items-start gap-3 px-5 py-4 rounded-2xl bg-amber-50 border border-amber-200">
                <AlertCircleIcon className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-amber-800">Aviso urgente</p>
                  <p className="text-sm text-amber-700 mt-0.5">{AVISOS.find(a => a.urgente && !lidas.includes(a.id))?.texto}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLidas(l => [...l, ...AVISOS.filter(a => a.urgente).map(a => a.id)])}
                  className="p-1 rounded-lg hover:bg-amber-100 text-amber-500 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  aria-label="Dispensar aviso"
                >
                  <XIcon className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Saudação */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h1 className="text-2xl font-bold text-gray-800 leading-tight">
                  Olá, {nomeUsuario.split(" ")[0]}!
                </h1>
                <p className="text-sm text-gray-500 mt-0.5">{hojeFormatado} · {hora}</p>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${online ? "bg-green-50 border-green-200 text-green-700" : "bg-yellow-50 border-yellow-200 text-yellow-700"}`}>
                <span className={`w-2 h-2 rounded-full ${online ? "bg-green-500 animate-pulse" : "bg-yellow-400"}`} aria-hidden="true" />
                {online ? "Sistema online" : "Sem conexão"}
              </div>
            </div>

            {/* ── Grade de módulos (estilo Ibutumy) ── */}
            <section aria-label="Módulos do sistema">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {MODULOS.map(m => (
                  <ModuloCard key={m.id} modulo={m} onClick={handleModulo} />
                ))}
              </div>
            </section>

            {/* ── Informações: Avisos + Agenda ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

              {/* Mural de avisos */}
              <section aria-labelledby="titulo-avisos">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100" style={{ background: "linear-gradient(135deg, #0d5c52, #1a7a6e)" }}>
                    <h2 id="titulo-avisos" className="font-bold text-white flex items-center gap-2 text-sm">
                      📢 Mural de Avisos
                    </h2>
                    <span className="text-white/60 text-[10px]">Comunicados oficiais</span>
                  </div>
                  <div className="p-4 flex flex-col gap-3">
                    {AVISOS.map(av => (
                      <article key={av.id} className={`flex gap-3 p-3 rounded-xl border ${av.urgente ? "bg-red-50 border-red-200" : "bg-gray-50 border-gray-100"}`}>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <h3 className="font-semibold text-gray-800 text-sm">{av.titulo}</h3>
                            {av.urgente && <span className="text-[10px] font-bold uppercase text-red-600 bg-red-100 px-2 py-0.5 rounded-full border border-red-200 shrink-0">Urgente</span>}
                          </div>
                          <p className="text-xs text-gray-500 mt-1 leading-relaxed">{av.texto}</p>
                          <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-400">
                            <span>{av.publicoPor}</span><span>·</span><span>{av.data}</span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </section>

              {/* Agenda */}
              <section aria-labelledby="titulo-agenda">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100" style={{ background: "linear-gradient(135deg, #0d5c52, #1a7a6e)" }}>
                    <h2 id="titulo-agenda" className="font-bold text-white flex items-center gap-2 text-sm">
                      📅 Agenda da Unidade
                    </h2>
                    <span className="text-white/60 text-[10px]">Próximos eventos</span>
                  </div>
                  <ul className="p-4 flex flex-col gap-2" aria-label="Eventos">
                    {AGENDA.map((item, i) => {
                      const cores = {
                        prazo:   "bg-red-50 border-red-200 text-red-700",
                        reuniao: "bg-blue-50 border-blue-200 text-blue-700",
                        evento:  "bg-green-50 border-green-200 text-green-700",
                        feriado: "bg-yellow-50 border-yellow-200 text-yellow-700",
                      };
                      const c = cores[item.tipo] || cores.evento;
                      return (
                        <li key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${c}`}>
                          <span className="font-bold text-xs w-10 shrink-0">{item.data}</span>
                          <span className="text-xs leading-snug">{item.evento}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </section>
            </div>

            {/* Cardápio */}
            <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-white border border-gray-100 shadow-sm">
              <span className="text-2xl" aria-hidden="true">🍽️</span>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Cardápio de hoje</span>
                <p className="text-sm text-gray-700 font-medium mt-0.5">Arroz, feijão, frango grelhado, salada e suco de caju</p>
              </div>
            </div>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-8 py-5 bg-white">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
          <p>© 2026 Intranet IEMA — Portal Escolar Interno</p>
          <p>Desenvolvido para uso interno da unidade</p>
        </div>
      </footer>

      {modalChamado && <ChamadoModal onFechar={() => setModalChamado(false)} />}
      <InstalarApp />
    </div>
  );
}

export default App;
