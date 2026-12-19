import { useEffect, useState } from "react";
import { Link } from "react-router";
import ArrowRight from "icon:arrow-right";
import GraduationCap from "icon:graduation-cap";
import FileUp from "icon:file-up";
import Building2 from "icon:building-2";
import { COURSES, AREAS } from "../data/courses.js";
import { pb } from "../lib/pb.js";
import TalentCard from "../components/TalentCard.jsx";

const steps = [
  { icon: GraduationCap, title: "Conclui o 3º ano", text: "Você termina o curso técnico junto com o Ensino Médio, com o diploma na mão." },
  { icon: FileUp, title: "Envia o currículo", text: "Preenche um formulário rápido e anexa o PDF. Leva poucos minutos." },
  { icon: Building2, title: "Empresas encontram você", text: "Quem está contratando navega pelo banco, baixa o currículo e entra em contato." },
];

export default function Home() {
  const [latest, setLatest] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    pb.collection("curriculos")
      .getList(1, 3, { sort: "-created", signal: controller.signal, requestKey: null })
      .then((r) => setLatest(r.items))
      .catch((e) => {
        if (e?.isAbort || e?.name === "AbortError") return;
        console.error(e);
      });
    return () => controller.abort();
  }, []);

  const featured = AREAS.map((a) => COURSES.find((c) => c.area === a));

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="grain absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 md:grid-cols-[1.15fr_1fr] md:pb-24 md:pt-20">
          <div>
            <img
              src="/static/iema-logo.png"
              alt="IEMA — Instituto de Educação, Ciência e Tecnologia do Maranhão, IP Cururupu"
              width="194"
              height="148"
              className="rise mb-6 h-24 w-auto rounded-2xl bg-white p-2 shadow-sm sm:h-28"
            />
            <p className="rise inline-block rounded-full bg-amber px-4 py-1 text-sm font-bold uppercase tracking-wider text-ink">
              IEMA Cururupu · Maranhão
            </p>
            <h1 className="rise d1 mt-5 text-[2.4rem] font-extrabold leading-[1.02] tracking-tight text-brand sm:text-6xl lg:text-7xl">
              Conecta<span className="underline decoration-amber decoration-[10px] underline-offset-[6px]">Tec</span>-IEMA
            </h1>
            <p className="rise d2 mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Conheça os cursos técnicos do IEMA e, quando o 3º ano chega ao fim, deixe seu currículo
              pronto aqui para as empresas que procuram jovens preparados.
            </p>
            <div className="rise d3 mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/cursos" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-7 text-base font-semibold text-white transition hover:bg-ink">
                Ver os cursos <ArrowRight width="20" height="20" />
              </Link>
              <Link to="/enviar-curriculo" className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-brand px-7 text-base font-semibold text-brand transition hover:bg-brand-soft">
                Sou formando: enviar currículo
              </Link>
            </div>
          </div>

          <div className="rise d2 relative mx-auto w-full max-w-md md:max-w-none">
            <div aria-hidden="true" className="absolute -bottom-4 -left-4 h-full w-full rounded-[2rem] bg-brand" />
            <img
              src="/static/stock_iema-students-3e6c8f-0.jpg"
              alt="Dois estudantes trabalhando em computadores em um laboratório"
              className="relative aspect-[4/5] w-full rounded-[2rem] border-4 border-ink object-cover"
            />
            <div className="absolute -right-2 bottom-6 max-w-[11rem] rounded-2xl border-2 border-ink bg-amber p-4 shadow-[4px_4px_0_0_#0a1a3a] sm:-right-5">
              <p className="font-display text-4xl font-extrabold leading-none text-ink">3 anos</p>
              <p className="mt-1 text-sm font-semibold text-ink">Ensino Médio + curso técnico</p>
            </div>
          </div>
        </div>
      </section>

      {/* CURSOS */}
      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="text-4xl font-extrabold tracking-tight text-brand md:text-5xl">Cursos para cada vocação</h2>
              <p className="mt-3 max-w-xl text-lg text-muted">Quatro áreas e oito cursos. Escolha o que combina com você.</p>
            </div>
            <Link to="/cursos" className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand underline underline-offset-4">
              Ver todos os cursos <ArrowRight width="18" height="18" />
            </Link>
          </div>

          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((c, i) => (
              <li key={c.name}>
                <Link to={`/cursos#${encodeURIComponent(c.area)}`} className="group flex h-full flex-col rounded-3xl border-2 border-ink/10 bg-cream p-6 transition hover:-translate-y-1 hover:border-brand">
                  <span aria-hidden="true" className="font-display text-5xl font-extrabold text-amber-deep">0{i + 1}</span>
                  <h3 className="mt-2 text-2xl font-bold text-brand">{c.area}</h3>
                  <p className="mt-2 text-muted">{COURSES.filter((x) => x.area === c.area).map((x) => x.name).join(" · ")}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-5 font-semibold text-brand">
                    Explorar <ArrowRight width="18" height="18" className="transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
            <li>
              <Link to="/banco-de-talentos" className="flex h-full flex-col justify-between rounded-3xl bg-brand p-6 text-white transition hover:bg-ink">
                <span className="font-display text-3xl font-extrabold">Já se formou?</span>
                <span className="mt-2 text-white">Veja quem já deixou o currículo no Banco de Talentos.</span>
                <span className="mt-5 inline-flex items-center gap-2 font-semibold text-amber">Abrir o banco <ArrowRight width="18" height="18" /></span>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="max-w-2xl text-4xl font-extrabold tracking-tight text-brand md:text-5xl">Do 3º ano ao primeiro emprego</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="relative rounded-3xl border-2 border-ink bg-white p-7 shadow-[6px_6px_0_0_#f5a300]">
                <span className="font-display absolute -top-5 left-6 grid size-10 place-items-center rounded-full bg-ink text-lg font-extrabold text-white">{i + 1}</span>
                <s.icon width="32" height="32" className="mt-2 text-brand" />
                <h3 className="mt-4 text-2xl font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TALENTOS RECENTES */}
      {latest.length > 0 && (
        <section className="bg-white py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-5">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <h2 className="text-4xl font-extrabold tracking-tight text-brand md:text-5xl">Currículos recentes</h2>
              <Link to="/banco-de-talentos" className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand underline underline-offset-4">
                Ver todos <ArrowRight width="18" height="18" />
              </Link>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latest.map((item) => <TalentCard key={item.id} item={item} />)}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-amber">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">Terminou o 3º ano? Seu currículo cabe aqui.</h2>
            <p className="mt-2 text-lg text-ink">Leva poucos minutos e fica à vista de quem contrata.</p>
          </div>
          <Link to="/enviar-curriculo" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-ink px-7 text-base font-semibold text-white hover:bg-brand">
            Enviar meu currículo <ArrowRight width="20" height="20" />
          </Link>
        </div>
      </section>
    </>
  );
}
