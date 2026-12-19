import { useEffect } from "react";
import { NavLink, Outlet } from "react-router";
import Gauge from "icon:gauge";
import Truck from "icon:truck";
import Zap from "icon:zap";
import Boxes from "icon:boxes";
import ShoppingCart from "icon:shopping-cart";
import HardDriveDownload from "icon:hard-drive-download";
import { useDados } from "../lib/dados.jsx";

let ultimoAviso = -1;

const itens = [
  { to: "/", rotulo: "Painel", Icon: Gauge, fim: true, chave: "alertas" },
  { to: "/atalhos", rotulo: "Atalhos", Icon: Zap },
  { to: "/veiculos", rotulo: "Veículos", Icon: Truck },
  { to: "/estoque", rotulo: "Estoque", Icon: Boxes },
  { to: "/compras", rotulo: "Compras", Icon: ShoppingCart, chave: "compras" },
  { to: "/backup", rotulo: "Backup", Icon: HardDriveDownload },
];

function Marca() {
  return (
    <div className="flex items-center gap-3 bg-ink">
      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-amber text-ink">
        <Truck className="h-6 w-6" aria-hidden="true" />
      </span>
      <span className="flex flex-col">
        <span className="h-display text-2xl leading-none text-white">
          Revi<span className="text-amber">sa</span>
        </span>
        <span className="mt-1 text-xs leading-none text-white/80">A sua frota sempre em dia</span>
      </span>
    </div>
  );
}

export default function Layout() {
  const { alertas, solicitacoesAbertas, carregando } = useDados();
  const contagens = { alertas: alertas.length, compras: solicitacoesAbertas.length };

  useEffect(() => {
    if (carregando || !alertas.length) return;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    if (ultimoAviso === alertas.length) return;
    ultimoAviso = alertas.length;
    new Notification("Revisa", {
      body: `${alertas.length} veículo(s) com revisão próxima ou atrasada.`,
    });
  }, [carregando, alertas.length]);

  return (
    <div className="min-h-screen">
      <aside className="on-dark no-print fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-ink p-5 text-white lg:flex">
        <Marca />
        <div className="hazard mt-5 h-2 rounded-full" aria-hidden="true" />
        <nav className="mt-6 flex flex-col gap-1" aria-label="Menu principal">
          {itens.map(({ to, rotulo, Icon, fim, chave }) => (
            <NavLink
              key={to}
              to={to}
              end={fim}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-base font-semibold ${
                  isActive ? "bg-amber text-ink" : "text-white hover:bg-white/10"
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="flex-1">{rotulo}</span>
              {chave && contagens[chave] > 0 && (
                <span className="rounded-full bg-alert px-2 py-0.5 text-sm text-white">
                  {contagens[chave]}
                  <span className="sr-only"> pendentes</span>
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <p className="mt-auto text-sm text-white/80">
          Revisões, peças e compras da sua frota num só lugar.
        </p>
      </aside>

      <header className="on-dark no-print sticky top-0 z-20 bg-ink px-4 py-3 lg:hidden">
        <Marca />
        <div className="hazard mt-3 h-1.5 rounded-full" aria-hidden="true" />
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:ml-64 lg:max-w-none lg:px-10 lg:pb-12 lg:pt-10">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>

      <nav
        className="on-dark no-print fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t-2 border-amber bg-ink lg:hidden"
        aria-label="Menu principal"
      >
        {itens.map(({ to, rotulo, Icon, fim, chave }) => (
          <NavLink
            key={to}
            to={to}
            end={fim}
            className={({ isActive }) =>
              `relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 py-2 text-xs font-semibold ${
                isActive ? "bg-amber text-ink" : "text-white"
              }`
            }
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {rotulo}
            {chave && contagens[chave] > 0 && (
              <span className="absolute right-3 top-1 rounded-full bg-alert px-1.5 text-xs text-white">
                {contagens[chave]}
                <span className="sr-only"> pendentes</span>
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
