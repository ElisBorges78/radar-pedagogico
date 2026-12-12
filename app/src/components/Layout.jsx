import { WHATSAPP_LINK, WHATSAPP_TEXTO } from "../lib/contato";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import IconeAdmin from "icon:shield-check";
import { BotaoInstalar } from "./InstalarApp";
import { useEffect, useRef, useState } from "react";
import { pb } from "../lib/pb";
import { sair } from "../lib/acesso";
import { FaixaValidade } from "./AvisoValidade";

export function Marca({ className = "" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#16213A" />
      <circle cx="16" cy="16" r="8.5" fill="#FFD84D" />
      <path d="M11.8 16.4l3 3 5.6-6.2" fill="none" stroke="#16213A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function useRenovacoes(dono) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!dono) return;
    let vivo = true;
    pb.collection("acessos")
      .getList(1, 1, { filter: 'pediu_renovacao != ""', requestKey: null })
      .then((r) => vivo && setN(r.totalItems))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [dono]);
  return n;
}

function MenuAdmin({ renovacoes }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => setAberto(false), [pathname]);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e) => ref.current && !ref.current.contains(e.target) && setAberto(false);
    const esc = (e) => e.key === "Escape" && setAberto(false);
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);
  const item = "flex min-h-11 items-center justify-between gap-3 px-4 py-2 text-ink no-underline hover:bg-marker/40 font-bold";
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="btn btn-sm btn-light relative !px-2.5"
        aria-expanded={aberto}
        aria-haspopup="true"
        onClick={() => setAberto((v) => !v)}
      >
        <IconeAdmin className="h-5 w-5" aria-hidden="true" />
        <span className="sr-only">Administração</span>
        {renovacoes > 0 && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-ink bg-marker" aria-hidden="true" />}
      </button>
      {aberto && (
        <div className="absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-xl border-2 border-ink bg-paper shadow-lg">
          <Link to="/pedidos" className={item}>
            Pedidos
          </Link>
          <Link to="/alunos" className={item + " border-t border-line"}>
            Alunos
            {renovacoes > 0 && <span className="rounded-full bg-marker px-1.5 text-xs font-extrabold">{renovacoes} renovar</span>}
          </Link>
          <Link to="/conta-admin" className={item + " border-t border-line"}>
            Minha conta
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Layout({ acesso }) {
  const renovacoes = useRenovacoes(acesso.dono);
  const navegar = useNavigate();
  const toques = useRef({ n: 0, t: 0 });
  function aoTocarNaMarca(e) {
    const agora = Date.now();
    const c = toques.current;
    c.n = agora - c.t > 3000 ? 1 : c.n + 1;
    c.t = agora;
    if (c.n >= 5) {
      c.n = 0;
      e.preventDefault();
      navegar("/admin");
    }
  }
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" onClick={aoTocarNaMarca} className="flex items-center gap-2.5 no-underline text-ink">
            <Marca className="h-9 w-9" />
            <span className="font-display text-2xl font-extrabold leading-none">Gabarito</span>
          </Link>
          <div className="flex items-center gap-2">
            <BotaoInstalar />
            {acesso.dono && <MenuAdmin renovacoes={renovacoes} />}
            {acesso.logado ? (
              <>
                <Link to="/planos" className="btn btn-sm btn-light">
                  Meus planos
                </Link>
                <Link to="/novo" className="btn btn-sm">
                  Criar meu plano
                </Link>
                <button type="button" className="btn btn-sm btn-light" onClick={sair}>
                  Sair
                </button>
              </>
            ) : (
              <Link to="/entrar" className="btn btn-sm">
                Entrar
              </Link>
            )}
          </div>
        </div>
      </header>
      <FaixaValidade acesso={acesso} />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <Marca className="h-8 w-8" />
            <span className="font-display text-xl font-extrabold">Gabarito</span>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-paper">
            Plataforma independente de organização de estudos. Sem vínculo com bancas organizadoras ou órgãos públicos.
            Confira sempre o edital oficial do seu concurso.
          </p>
          <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="font-bold text-paper underline underline-offset-4">
            Acesso e dúvidas: WhatsApp {WHATSAPP_TEXTO}
            <span className="sr-only"> (abre em outra aba)</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
