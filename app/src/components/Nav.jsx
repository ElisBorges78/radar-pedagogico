import { useState } from "react";
import { NavLink, Link } from "react-router";
import MapIcon from "icon:map";
import BookOpenIcon from "icon:book-open";
import TrophyIcon from "icon:trophy";
import InfoIcon from "icon:info";
import UsersIcon from "icon:users";
import ImageIcon from "icon:image";
import ShieldIcon from "icon:shield";
import MenuIcon from "icon:menu";
import XIcon from "icon:x";

const links = [
  { to: "/", label: "Início", icon: MapIcon },
  { to: "/mapa", label: "Mapa Interativo", icon: MapIcon },
  { to: "/saberes", label: "Saberes Locais", icon: BookOpenIcon },
  { to: "/desafios", label: "Desafios", icon: TrophyIcon },
  { to: "/galeria", label: "Galeria", icon: ImageIcon },
  { to: "/sobre", label: "Sobre o Projeto", icon: InfoIcon },
  { to: "/personagens", label: "Personagens", icon: UsersIcon },
];

const curadoriaLink = { to: "/curadoria", label: "Curadoria", icon: ShieldIcon };

export default function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-[#1a3a2a] text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="text-[#f5c842] text-2xl">♦</span>
          <div className="leading-tight">
            <div className="font-display font-bold text-lg tracking-wide text-white">MAPA DAS VOZES</div>
            <div className="text-[10px] text-green-300 leading-none">Histórias, saberes e culturas</div>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `px-3 py-1.5 text-sm rounded-sm transition-colors font-medium ${
                  isActive
                    ? "bg-[#f5c842] text-[#1a3a2a]"
                    : "text-green-100 hover:bg-white/10"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          {/* Curadoria — visível mas protegida por senha */}
          <NavLink
            to={curadoriaLink.to}
            className={({ isActive }) =>
              `ml-2 flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-sm border transition-colors font-semibold ${
                isActive
                  ? "bg-[#f5c842] text-[#1a3a2a] border-[#f5c842]"
                  : "text-[#f5c842]/70 border-[#f5c842]/30 hover:border-[#f5c842]/70 hover:text-[#f5c842]"
              }`
            }
          >
            <ShieldIcon className="w-3.5 h-3.5" />
            {curadoriaLink.label}
          </NavLink>
        </nav>

        {/* Mobile toggle */}
        <button
          className="lg:hidden p-2 rounded-sm hover:bg-white/10 transition-colors"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
        >
          {open ? <XIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="lg:hidden bg-[#122a1e] border-t border-white/10 px-4 py-3 flex flex-col gap-1">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `px-4 py-3 text-sm rounded-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#f5c842] text-[#1a3a2a]"
                    : "text-green-100 hover:bg-white/10"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          <NavLink
            to={curadoriaLink.to}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `px-4 py-3 text-sm rounded-sm font-semibold transition-colors flex items-center gap-2 border-t border-white/10 mt-1 pt-3 ${
                isActive
                  ? "bg-[#f5c842] text-[#1a3a2a]"
                  : "text-[#f5c842]/80 hover:bg-white/10"
              }`
            }
          >
            <ShieldIcon className="w-4 h-4" />
            {curadoriaLink.label}
          </NavLink>
        </nav>
      )}
    </header>
  );
}
