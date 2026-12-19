import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import Menu from "icon:menu";
import X from "icon:x";
import Shield from "icon:shield";
import Logo from "./Logo.jsx";

const links = [
  { to: "/cursos", label: "Cursos" },
  { to: "/banco-de-talentos", label: "Banco de Talentos" },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    setOpen(false);
  }, [pathname]);

  const linkClass = ({ isActive }) =>
    `inline-flex min-h-11 items-center border-b-4 px-1 text-base font-semibold transition-colors ${
      isActive ? "border-amber text-brand" : "border-transparent text-ink hover:border-brand/30"
    }`;

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:font-semibold">
        Pular para o conteúdo
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Link to="/" aria-label="IEMA — página inicial" className="inline-flex"><Logo /></Link>

          <nav aria-label="Principal" className="hidden items-center gap-8 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass}>{l.label}</NavLink>
            ))}
            <Link to="/enviar-curriculo" className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 text-base font-semibold text-white transition hover:bg-ink">
              Enviar meu currículo
            </Link>
          </nav>

          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border-2 border-brand px-4 font-semibold text-brand md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
          >
            {open ? <X width="20" height="20" /> : <Menu width="20" height="20" />}
            <span>{open ? "Fechar" : "Menu"}</span>
          </button>
        </div>

        {open && (
          <nav id="menu-mobile" aria-label="Principal (celular)" className="border-t border-line bg-cream px-5 pb-5 md:hidden">
            <ul className="flex flex-col py-2">
              {links.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} className={({ isActive }) => `flex min-h-12 items-center border-b border-line text-lg font-semibold ${isActive ? "text-brand" : "text-ink"}`}>
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <Link to="/enviar-curriculo" className="mt-3 flex min-h-12 items-center justify-center rounded-full bg-brand px-5 text-base font-semibold text-white">
              Enviar meu currículo
            </Link>
          </nav>
        )}
      </header>

      <main id="conteudo" className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-brand text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-white">
              Ensino técnico de qualidade e um caminho direto para o primeiro emprego.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-amber">Navegue</h2>
            <ul className="mt-3 space-y-1">
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/cursos">Cursos</Link></li>
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/banco-de-talentos">Banco de Talentos</Link></li>
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/enviar-curriculo">Enviar currículo</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-amber">Para empresas</h2>
            <p className="mt-3 text-white">
              Procurando jovens técnicos formados? Veja os currículos e fale direto com os candidatos.
            </p>
          </div>
        </div>
        <div className="relative border-t border-white/20 px-5 py-4 text-center text-sm text-white">
          © {new Date().getFullYear()} IEMA — Instituto Estadual de Educação, Ciência e Tecnologia do Maranhão
          <Link to="/admin" className="absolute right-2 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full opacity-20 transition hover:opacity-100 focus-visible:opacity-100">
            <Shield width="16" height="16" aria-hidden="true" />
            <span className="sr-only">Área da coordenação</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}
