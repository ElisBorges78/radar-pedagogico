import { Link } from "react-router";
import FileUp from "icon:file-up";
import ListChecks from "icon:list-checks";
import CalendarDays from "icon:calendar-days";
import PlayCircle from "icon:circle-play";
import PencilLine from "icon:pencil-line";
import ClipboardCheck from "icon:clipboard-check";
import TrendingUp from "icon:trending-up";
import Smartphone from "icon:smartphone";
import GraduationCap from "icon:graduation-cap";
import Target from "icon:target";
import RefreshCw from "icon:refresh-cw";
import ArrowRight from "icon:arrow-right";
import BotaoWhatsapp from "../components/BotaoWhatsapp";
import { QuadroInstalar } from "../components/InstalarApp";

const LETRAS = ["A", "B", "C", "D", "E"];
const MARCADAS = [2, 0, 3, 1, 4, 2];

function CartaoResposta() {
  return (
    <div aria-hidden="true" className="mt-5 grid gap-2 border-t-2 border-dashed border-ink pt-4">
      <div className="flex items-center gap-2 pl-8 text-xs font-extrabold tracking-widest">
        {LETRAS.map((l) => (
          <span key={l} className="grid w-[1.15rem] place-items-center">
            {l}
          </span>
        ))}
      </div>
      {MARCADAS.map((m, linha) => (
        <div key={linha} className="flex items-center gap-2">
          <span className="w-6 text-right text-xs font-extrabold">{String(linha + 1).padStart(2, "0")}</span>
          {LETRAS.map((_, i) => (
            <span key={i} className={`bubble ${i === m ? "bg-ink" : "bg-card"}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

function PlanoDemo() {
  const itens = [
    { t: "Compreensão e interpretação de textos", m: "Língua Portuguesa", feito: true },
    { t: "Razão e proporção", m: "Matemática", feito: true },
    { t: "Princípios fundamentais da Constituição", m: "Direito Constitucional", feito: false },
  ];
  return (
    <div className="relative">
      <div className="card rotate-2 p-5 shadow-[8px_8px_0_0_var(--color-ink)] sm:p-6">
        <p className="text-sm font-extrabold uppercase tracking-widest text-ink-soft">Segunda-feira · 2h</p>
        <ul className="mt-3 grid gap-2">
          {itens.map((i) => (
            <li key={i.t} className="flex items-start gap-3 rounded-lg border-2 border-ink bg-paper p-2.5">
              <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${i.feito ? "border-green bg-green" : "border-ink bg-card"}`}>
                {i.feito && (
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="#FFFBF1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 8.5l3.2 3L13 4.5" />
                  </svg>
                )}
              </span>
              <span>
                <span className={`block font-bold leading-snug ${i.feito ? "line-through" : ""}`}>{i.t}</span>
                <span className="mt-1 inline-block rounded-full border-[1.5px] border-ink bg-card px-2 text-xs font-bold">{i.m}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-marker px-3 py-2 font-bold">
          <PlayCircle className="h-5 w-5" /> Aulas gratuitas para cada tópico
        </div>
        <CartaoResposta />
      </div>
      <div className="carimbo absolute -bottom-5 -left-3 rounded-lg border-4 border-green bg-paper/90 px-4 py-1 font-display text-2xl font-extrabold uppercase tracking-wider text-green sm:-left-8 sm:text-3xl">
        Aprovado
      </div>
    </div>
  );
}

function HeroFoto() {
  return (
    <div className="relative pb-10 sm:pb-12">
      <div className="overflow-hidden rounded-3xl border-2 border-ink bg-paper-2 shadow-[8px_8px_0_0_var(--color-ink)]">
        <img
          src="/static/stock_hero-estudante-60e3ae-0.jpg"
          alt="Estudante concentrada, com fones de ouvido, anotando em um caderno enquanto o cronograma aparece no notebook ao lado"
          width="1080"
          height="1620"
          fetchPriority="high"
          className="aspect-[4/5] w-full object-cover object-[30%_40%] sm:aspect-[5/6]"
        />
      </div>
      <div className="carimbo absolute -top-4 -right-1 rounded-lg border-4 border-green bg-paper px-4 py-1 font-display text-2xl font-extrabold uppercase tracking-wider text-green sm:-right-5 sm:text-3xl">
        Aprovado
      </div>
      <div className="card absolute bottom-0 left-3 w-[82%] max-w-xs -rotate-2 p-4 shadow-[6px_6px_0_0_var(--color-ink)] sm:-left-8">
        <p className="text-xs font-extrabold uppercase tracking-widest text-ink-soft">Hoje · 2h de estudo</p>
        <ul className="mt-2 grid gap-1.5 text-sm font-bold">
          <li className="flex items-center gap-2">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-green bg-green">
              <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="#FFFBF1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 8.5l3.2 3L13 4.5" />
              </svg>
            </span>
            <span className="line-through">Interpretação de textos</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="h-5 w-5 shrink-0 rounded-full border-2 border-ink bg-card" />
            Razão e proporção
          </li>
        </ul>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full border-2 border-ink bg-card">
          <div className="h-full w-3/5 bg-green" />
        </div>
        <p className="mt-1 text-xs font-bold text-ink-soft">60% da semana concluído</p>
      </div>
    </div>
  );
}

const DESTAQUES = [
  { Icone: GraduationCap, texto: "Aulas gratuitas para cada tópico" },
  { Icone: PencilLine, texto: "Exercícios com gabarito comentado" },
  { Icone: ClipboardCheck, texto: "Simulados no estilo da banca" },
  { Icone: Smartphone, texto: "Funciona no celular e no computador" },
];

const FERRAMENTAS = [
  { Icone: CalendarDays, cor: "bg-marker", titulo: "Cronograma sob medida", texto: "Você informa as horas por dia e a data da prova. O plano distribui cada tópico no calendário." },
  { Icone: PlayCircle, cor: "bg-green text-paper", titulo: "Aulas gratuitas", texto: "Vídeo-aulas, playlists e atalhos para o Gran e o PCI em cada tópico." },
  { Icone: PencilLine, cor: "bg-card", titulo: "Exercícios comentados", texto: "Questões por tópico, com a resposta explicada logo depois de marcar." },
  { Icone: ClipboardCheck, cor: "bg-marker", titulo: "Simulados", texto: "Provas completas com tempo, cartão-resposta e correção na hora." },
  { Icone: TrendingUp, cor: "bg-green text-paper", titulo: "Seu desempenho", texto: "Veja em quais matérias você acerta mais e onde precisa reforçar." },
  { Icone: RefreshCw, cor: "bg-card", titulo: "Reforço e replanejamento", texto: "Perdeu alguns dias? Um clique redistribui só o que falta." },
];

const PASSOS = [
  { Icone: FileUp, titulo: "Anexe o edital", texto: "Envie o PDF do edital ou cole o conteúdo programático. Eu encontro as matérias e os tópicos para você." },
  { Icone: ListChecks, titulo: "Confira a lista", texto: "Escolha o cargo, desmarque o que não cai na prova e acrescente o que faltou, tudo em uma tela." },
  { Icone: CalendarDays, titulo: "Estude dia a dia", texto: "Receba um cronograma sob medida, com aulas gratuitas ao lado de cada tópico e progresso salvo." },
];


export default function Home({ acesso }) {
  const rolarParaComo = () => document.getElementById("como")?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-20 sm:px-6 sm:pt-16 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="subir chip bg-marker" style={{ animationDelay: "0ms" }}>
            Bem-vindo(a) ao Gabarito
          </p>
          <h1 className="subir mt-5 text-5xl leading-[1.02] font-extrabold sm:text-6xl lg:text-7xl" style={{ animationDelay: "90ms" }}>
            Anexe o edital. Receba o <span className="marker">plano de estudos</span> pronto.
          </h1>
          <p className="subir mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl" style={{ animationDelay: "180ms" }}>
            Eu leio o conteúdo programático do seu concurso, organizo matéria por matéria e distribuo tudo no calendário, com aulas gratuitas para cada tópico.
          </p>
          <p className="subir mt-6 max-w-xl border-l-4 border-ink pl-4 font-display text-xl font-bold leading-snug italic" style={{ animationDelay: "230ms" }}>
            “Quem estuda um pouco todo dia chega mais longe do que quem estuda muito só de vez em quando.”
          </p>
          <div className="subir mt-8 flex flex-wrap gap-3" style={{ animationDelay: "270ms" }}>
            {acesso.logado ? (
              <Link to="/novo" className="btn">
                Anexar meu edital <ArrowRight className="h-5 w-5" />
              </Link>
            ) : (
              <BotaoWhatsapp className="btn" rotulo="Quero adquirir meu plano:" />
            )}
            {acesso.logado && (
              <Link to="/planos" className="btn btn-light">
                Meus planos e editais prontos
              </Link>
            )}
            <button type="button" className="btn btn-light" onClick={rolarParaComo}>
              Como funciona
            </button>
          </div>
          <p className="subir mt-5 text-sm font-semibold text-ink-soft" style={{ animationDelay: "340ms" }}>
            {acesso.logado ? "Seu plano fica salvo em um link só seu." : "Para adquirir o seu plano de estudos, fale com o proprietário pelo WhatsApp. Quem já tem o código entra pelo botão “Entrar”, no alto da página."}
          </p>
        </div>
        <div className="subir mx-auto w-full max-w-md lg:max-w-none" style={{ animationDelay: "200ms" }}>
          <HeroFoto />
        </div>
      </section>

      <section aria-label="Destaques da plataforma" className="border-y-2 border-ink bg-ink text-paper">
        <ul className="mx-auto grid max-w-6xl gap-x-6 gap-y-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {DESTAQUES.map(({ Icone, texto }) => (
            <li key={texto} className="flex items-center gap-3 font-bold text-paper">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-marker text-ink">
                <Icone className="h-6 w-6" />
              </span>
              {texto}
            </li>
          ))}
        </ul>
      </section>

      <section id="como" className="scroll-mt-16 border-y-2 border-ink bg-paper-2">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="text-4xl font-extrabold sm:text-5xl">Do PDF ao cronograma em três passos</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {PASSOS.map(({ Icone, titulo, texto }, i) => (
              <li key={titulo} className="card relative p-6 pt-9">
                <span className="absolute -top-5 left-5 grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-marker font-display text-xl font-extrabold">
                  {i + 1}
                </span>
                <Icone className="h-8 w-8" />
                <h3 className="mt-3 text-2xl font-extrabold">{titulo}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.15fr]">
          <div className="mx-auto w-full max-w-md lg:sticky lg:top-24">
            <PlanoDemo />
          </div>
          <div>
            <p className="chip bg-marker">
              <Target className="h-4 w-4" /> Tudo em um só lugar
            </p>
            <h2 className="mt-4 text-4xl font-extrabold sm:text-5xl">Feito para você chegar à prova com tudo revisto</h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {FERRAMENTAS.map(({ Icone, cor, titulo, texto }) => (
                <li key={titulo} className="card flex gap-4 p-4">
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-ink ${cor}`}>
                    <Icone className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="text-xl font-extrabold leading-tight">{titulo}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">{texto}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <QuadroInstalar />

      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-3xl border-2 border-ink bg-ink p-8 text-paper sm:p-14">
          <h2 className="max-w-2xl text-4xl font-extrabold text-paper sm:text-5xl">
            Seu <span className="rounded bg-marker px-2 text-ink">edital</span> já saiu? Comece hoje.
          </h2>
          <p className="mt-4 max-w-xl text-lg text-paper">
            {acesso.logado ? "Leva poucos minutos para transformar o PDF em um plano que cabe na sua rotina." : "Para adquirir o seu plano de estudos, fale com o proprietário."}
          </p>
          {acesso.logado ? (
            <Link to="/novo" className="btn mt-8 border-marker bg-marker text-ink shadow-[4px_4px_0_0_var(--color-paper)] hover:bg-paper">
              Criar meu plano agora <ArrowRight className="h-5 w-5" />
            </Link>
          ) : (
            <>
              <div className="mt-8">
                <BotaoWhatsapp rotulo="Chamar no WhatsApp:" />
              </div>
              <p className="mt-4 text-paper">
                Prefere deixar seu contato?{" "}
                <Link to="/pedir" className="font-bold text-paper underline underline-offset-4">
                  Peça que o proprietário te chame
                </Link>
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
