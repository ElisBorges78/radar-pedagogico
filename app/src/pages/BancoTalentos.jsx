import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { COURSES } from "../data/courses.js";
import { pb } from "../lib/pb.js";
import TalentCard from "../components/TalentCard.jsx";

export default function BancoTalentos() {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const course = params.get("curso") || "";

  useEffect(() => {
    const controller = new AbortController();
    pb.collection("curriculos")
      .getFullList({ sort: "-created", signal: controller.signal, requestKey: null })
      .then(setItems)
      .catch((e) => {
        if (e?.isAbort || e?.name === "AbortError") {
          if (!controller.signal.aborted) setError("Não foi possível carregar os currículos agora.");
          return;
        }
        console.error(e);
        setError("Não foi possível carregar os currículos agora. Tente novamente em instantes.");
      });
    return () => controller.abort();
  }, []);

  const shown = useMemo(() => {
    if (!items) return [];
    const term = q.trim().toLowerCase();
    return items.filter((i) => {
      if (course && i.course !== course) return false;
      if (!term) return true;
      return [i.name, i.course, i.skills, i.summary, i.unit].join(" ").toLowerCase().includes(term);
    });
  }, [items, q, course]);

  return (
    <>
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
          <h1 className="text-5xl font-extrabold tracking-tight md:text-7xl">Banco de Talentos</h1>
          <p className="mt-4 max-w-2xl text-lg text-white">
            Currículos de estudantes que concluíram o 3º ano no IEMA. Empresas podem baixar o PDF e entrar em contato direto com cada candidato.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <form onSubmit={(e) => e.preventDefault()} className="grid gap-4 rounded-3xl border-2 border-ink/10 bg-white p-5 md:grid-cols-[2fr_1.2fr]">
          <div>
            <label htmlFor="busca" className="block text-sm font-bold text-ink">Buscar por nome, habilidade ou cidade</label>
            <input
              id="busca"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ex.: Excel, atendimento, São Luís"
              className="mt-1 min-h-12 w-full rounded-xl border-2 border-ink/20 bg-white px-4 text-base text-ink placeholder:text-muted focus:border-brand"
            />
          </div>
          <div>
            <label htmlFor="curso" className="block text-sm font-bold text-ink">Curso</label>
            <select
              id="curso"
              value={course}
              onChange={(e) => (e.target.value ? setParams({ curso: e.target.value }) : setParams({}))}
              className="mt-1 min-h-12 w-full rounded-xl border-2 border-ink/20 bg-white px-3 text-base text-ink focus:border-brand"
            >
              <option value="">Todos os cursos</option>
              {COURSES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
        </form>

        <div className="mt-8" aria-live="polite">
          {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 font-semibold text-red-900">{error}</p>}
          {!error && items === null && <p className="text-lg text-muted">Carregando currículos…</p>}
          {!error && items !== null && (
            <p className="text-lg font-semibold text-ink">
              {shown.length === 1 ? "1 currículo encontrado" : `${shown.length} currículos encontrados`}
            </p>
          )}
        </div>

        {items !== null && shown.length > 0 && (
          <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((i) => <TalentCard key={i.id} item={i} />)}
          </div>
        )}

        {items !== null && shown.length === 0 && (
          <div className="mt-6 rounded-3xl border-2 border-dashed border-brand/40 bg-white p-8 text-center md:p-12">
            <h2 className="text-3xl font-extrabold text-brand">
              {items.length === 0 ? "Os primeiros currículos vão aparecer aqui" : "Nenhum currículo com esses filtros"}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-lg text-muted">
              {items.length === 0
                ? "Formou no IEMA? Seja um dos primeiros a deixar o seu currículo à vista das empresas."
                : "Tente buscar por outra palavra ou escolher outro curso."}
            </p>
            <Link to="/enviar-curriculo" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-brand px-7 font-semibold text-white hover:bg-ink">
              Enviar meu currículo
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
