import { useState } from "react";
import { Link } from "react-router";
import Check from "icon:check";
import { COURSES, AREAS } from "../data/courses.js";

export default function Cursos() {
  const [area, setArea] = useState(() => {
    const h = decodeURIComponent(window.location.hash.replace("#", ""));
    return AREAS.includes(h) ? h : "Todos";
  });
  const shown = area === "Todos" ? COURSES : COURSES.filter((c) => c.area === area);

  return (
    <>
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
          <h1 className="text-5xl font-extrabold tracking-tight md:text-7xl">Nossos cursos</h1>
          <p className="mt-4 max-w-2xl text-lg text-white">
            Cursos técnicos feitos para o mercado, cursados junto com o Ensino Médio. Escolha uma área e descubra o que você vai aprender.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <div role="group" aria-label="Filtrar por área" className="flex flex-wrap gap-2">
          {["Todos", ...AREAS].map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setArea(a)}
              aria-pressed={area === a}
              className={`min-h-11 rounded-full border-2 px-5 text-base font-semibold transition ${
                area === a ? "border-brand bg-brand text-white" : "border-brand/30 bg-white text-brand hover:border-brand"
              }`}
            >
              {a}
            </button>
          ))}
        </div>

        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => (
            <li key={c.name} className="flex flex-col rounded-3xl border-2 border-ink/10 bg-white p-6">
              <span className="w-fit rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand">{c.area}</span>
              <h2 className="mt-3 text-2xl font-extrabold leading-tight text-ink">Técnico em {c.name}</h2>
              <p className="mt-2 text-muted">{c.text}</p>
              <ul className="mt-4 space-y-2">
                {c.learn.map((l) => (
                  <li key={l} className="flex items-start gap-2 text-ink">
                    <Check width="20" height="20" className="mt-0.5 shrink-0 text-amber-deep" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
              <Link
                to={`/banco-de-talentos?curso=${encodeURIComponent(c.name)}`}
                className="mt-auto inline-flex min-h-11 items-center pt-5 font-semibold text-brand underline underline-offset-4"
              >
                Ver formandos deste curso
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
