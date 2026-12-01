import { useMemo, useState } from "react";
import { Suspense } from "react";
import { NavLink, Outlet, Link } from "react-router";
import { LayoutDashboard, FileUp, Users, Trophy, ClipboardList, SlidersHorizontal, Menu, X, ChartColumn, Layers, KeyRound, LogOut, Gavel, ClipboardPen, ListChecks, Presentation, ShieldCheck, Sparkles } from "lucide-react";
import { cx } from "./ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { nomePerfil, paraUsuario, useAuth } from "../lib/auth.jsx";
import { gerarAlertas } from "../lib/domain.js";
import { RECURSOS } from "../lib/recursos.js";
import ProximoPasso from "./ProximoPasso.jsx";
import InstalarApp from "./InstalarApp.jsx";

// Quem não é gestor só vê estas páginas.
const PAGINAS_RESTRITAS = ["/areas", "/acessos"];

const GRUPOS = [
  {
    titulo: "Começar",
    itens: [
      { to: "/importar", rotulo: "Importar arquivos", dica: "Diário, atas e relatórios (PDF, Word)", icon: FileUp },
      { to: "/componentes", rotulo: "Outros componentes", dica: "PDFs de outras disciplinas", icon: Layers },
    ],
  },
  {
    titulo: "Acompanhar",
    itens: [
      { to: "/", rotulo: "Visão geral", dica: "Alertas e situação das turmas", icon: LayoutDashboard, end: true, alertas: true },
      { to: "/alunos", rotulo: "Alunos e turmas", dica: "Gráficos e projeção por aluno", icon: Users },
      { to: "/destaques", rotulo: "Destaques", dica: "Melhores resultados", icon: Trophy },
      { to: "/graficos", rotulo: "Gráficos", dica: "Destaques por turma e por curso", icon: ChartColumn },
      { to: "/conselho", rotulo: "Conselho de Classe", dica: "Relatório por turma e por série", icon: Gavel },
      { to: "/apresentacao-conselho", rotulo: "Apresentação do Conselho", dica: "Slides com tudo para projetar", icon: Presentation },
      { to: "/areas", rotulo: "Acompanhamento por área", dica: "Causas, casos prioritários e intervenções", icon: ClipboardPen },
      { to: "/plano-coletivo", rotulo: "PLA coletivo", dica: "Documentos e slides para os professores", icon: Users },
      { to: "/gestao", rotulo: "Gestão pedagógica", dica: "Encaminhamentos e intervenções das áreas", icon: ListChecks },
    ],
  },
  {
    titulo: "Conferir e ajustar",
    itens: [
      { to: "/levantamento", rotulo: "Levantamento dos diários", dica: "O que já foi importado", icon: ClipboardList },
      { to: "/criterios", rotulo: "Critérios", dica: "Média e frequência mínima", icon: SlidersHorizontal },
      { to: "/acessos", rotulo: "Acessos e senha", dica: "Trocar senha, novos usuários", icon: KeyRound },
    ],
  },
];

function Marca() {
  return (
    <Link to="/" className="flex items-center gap-3 rounded-lg">
      <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border border-radar/60 bg-ink-2">
        <span className="radar-sweep absolute inset-0 rounded-full" aria-hidden="true" />
        <span className="absolute inset-2 rounded-full border border-radar/40" aria-hidden="true" />
        <span className="radar-ping absolute right-2.5 top-3 size-2 rounded-full bg-amber" aria-hidden="true" />
        <span className="absolute right-2.5 top-3 size-2 rounded-full bg-amber" aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span className="font-display block text-xl font-extrabold tracking-tight text-white">Radar <span className="text-radar">Pedagógico</span></span>
      </span>
    </Link>
  );
}

function Sair() {
  const { conta, sair, perfil, ehAdmin } = useAuth();
  return (
    <div className="mt-5 border-t border-white/15 pt-4">
      <p className="mb-2 px-3 text-sm text-[#cfdbe0]">Entrou como <strong className="break-words text-white">{conta?.nome || paraUsuario(conta?.email)}</strong><span className="block text-xs">{nomePerfil(perfil)}</span></p>
      {ehAdmin && (
        <NavLink to="/administracao" className="mb-1 ml-3 grid size-11 place-items-center rounded-full text-[#6e8996] opacity-70 hover:opacity-100 focus-visible:opacity-100">
          <ShieldCheck className="size-4" aria-hidden="true" />
          <span className="sr-only">Administração</span>
        </NavLink>
      )}
      <button type="button" onClick={sair} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left font-semibold text-[#e9eef0] hover:bg-ink-2">
        <LogOut className="size-5" aria-hidden="true" /> Sair
      </button>
    </div>
  );
}

function Navegacao({ aoEscolher }) {
  const { alunos, criterios } = useRadar();
  const { ehGestor, ehAdmin } = useAuth();
  const grupos = useMemo(() => {
    if (!ehGestor) return GRUPOS.map((g) => ({ ...g, itens: g.itens.filter((i) => PAGINAS_RESTRITAS.includes(i.to)) })).filter((g) => g.itens.length);
    const novos = RECURSOS.filter((r) => ehAdmin || r.liberado).map((r) => ({ to: r.to, rotulo: r.rotulo, dica: r.liberado ? r.descricao : "Reservado: só a administração vê", icon: r.icon || Sparkles }));
    return [...GRUPOS, ...(novos.length ? [{ titulo: "Novidades", itens: novos }] : [])];
  }, [ehGestor, ehAdmin]);
  const urgentes = useMemo(() => (alunos.length ? gerarAlertas(alunos, criterios).criticos.length : 0), [alunos, criterios]);
  return (
    <nav aria-label="Principal" className="space-y-5">
      {grupos.map((g) => (
        <div key={g.titulo}>
          <p className="mb-1.5 px-3 text-xs font-bold tracking-[0.14em] text-radar uppercase">{g.titulo}</p>
          <ul className="space-y-1">
            {g.itens.map((it) => (
              <li key={it.to}>
                <NavLink
                  to={it.to}
                  end={it.end}
                  onClick={aoEscolher}
                  className={({ isActive }) =>
                    cx(
                      "flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 transition-colors",
                      isActive ? "bg-white text-ink" : "text-[#e9eef0] hover:bg-ink-2",
                    )
                  }
                >
                  {() => (
                    <>
                      <it.icon className="size-5 shrink-0" aria-hidden="true" />
                      <span className="flex-1 leading-tight">
                        <span className="block text-[0.95rem] font-semibold">{it.rotulo}</span>
                        <span className="block text-xs opacity-80">{it.dica}</span>
                      </span>
                      {it.alertas && urgentes > 0 && (
                        <span className="grid min-w-6 place-items-center rounded-full bg-danger px-1.5 py-0.5 text-xs font-bold text-white">
                          {urgentes}
                          <span className="sr-only"> alertas urgentes</span>
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export default function Layout() {
  const [aberto, setAberto] = useState(false);
  const { ehGestor } = useAuth();
  const { erro } = useRadar();
  return (
    <div className="layout-raiz min-h-screen lg:grid lg:grid-cols-[17rem_1fr]">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-amber focus:px-4 focus:py-2 focus:font-semibold focus:text-ink">
        Ir para o conteúdo
      </a>
      {/* Barra superior no celular */}
      <div className="sticky top-0 z-30 bg-ink px-4 py-3 lg:hidden nao-imprimir">
        <div className="flex items-center justify-between">
          <Marca />
          <button
            type="button"
            onClick={() => setAberto((v) => !v)}
            aria-expanded={aberto}
            aria-controls="menu-movel"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-radar/50 px-3 text-sm font-semibold text-white"
          >
            {aberto ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            Menu
          </button>
        </div>
        <div id="menu-movel" hidden={!aberto} className="pt-4 pb-2">
          <Navegacao aoEscolher={() => setAberto(false)} />
          <Sair />
        </div>
      </div>

      {/* Menu lateral no computador */}
      <aside className="hidden bg-ink lg:block nao-imprimir">
        <div className="sticky top-0 flex h-screen flex-col gap-8 overflow-y-auto p-5">
          <Marca />
          <Navegacao />
          <div className="mt-auto">
            <Sair />
            {ehGestor && <ProximoPasso compacto />}
            <div className="mt-3"><InstalarApp /></div>
          </div>
        </div>
      </aside>

      <main id="conteudo" className="min-w-0 px-4 py-6 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-6xl">
          {erro && (
            <p role="alert" className="mb-6 rounded-xl border border-danger bg-danger-soft px-4 py-3 font-medium text-danger">
              {erro}
            </p>
          )}
          <Suspense fallback={<p className="py-20 text-center text-muted" role="status">Carregando…</p>}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
