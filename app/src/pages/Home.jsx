import { Link } from "react-router";
import MapIcon from "icon:map";
import BookOpenIcon from "icon:book-open";
import TrophyIcon from "icon:trophy";
import UsersIcon from "icon:users";
import InfoIcon from "icon:info";
import StarIcon from "icon:star";

const features = [
  {
    icon: MapIcon,
    title: "Mapa Interativo",
    color: "bg-[#1a3a2a] text-[#f5c842]",
    desc: "Navegue pelos municípios e localidades, conheça suas culturas, tradições e referências históricas.",
    link: "/mapa",
    cta: "Acessar mapa →",
    ctaColor: "text-[#1a3a2a]",
  },
  {
    icon: BookOpenIcon,
    title: "Saberes Locais",
    color: "bg-[#4a2a7a] text-white",
    desc: "Compartilhe histórias, memórias, conhecimentos e manifestações da sua comunidade.",
    link: "/saberes",
    cta: "Compartilhar →",
    ctaColor: "text-[#4a2a7a]",
  },
  {
    icon: TrophyIcon,
    title: "Desafios Semanais",
    color: "bg-[#c44c2a] text-white",
    desc: "Participe dos desafios propostos toda semana e acesse conteúdos especiais sobre nossa cultura.",
    link: "/desafios",
    cta: "Ver desafio atual →",
    ctaColor: "text-[#8b2e10]",
  },
  {
    icon: InfoIcon,
    title: "Sobre o Projeto",
    color: "bg-[#1a6a8a] text-white",
    desc: "Entenda o propósito desta plataforma e como ela foi criada para a comunidade.",
    link: "/sobre",
    cta: "Saber mais →",
    ctaColor: "text-[#134f68]",
  },
  {
    icon: UsersIcon,
    title: "Personagens",
    color: "bg-[#d48c10] text-white",
    desc: "Conheça os guardiões da cultura: um personagem indígena, um quilombola e um africano.",
    link: "/personagens",
    cta: "Conhecer →",
    ctaColor: "text-[#7b5209]",
  },
];

const highlights = [
  { label: "Tambor de Crioula", local: "Cururupu – MA", tipo: "Manifestação Cultural", cor: "bg-[#1a3a2a]", badge: "bg-[#1a3a2a] text-white" },
  { label: "Saberes das Marés", local: "Cururupu – MA", tipo: "Saber Tradicional", cor: "bg-[#1a6a8a]", badge: "bg-[#1a6a8a] text-white" },
  { label: "Artesanato em Barro", local: "Cururupu – MA", tipo: "Ofício Tradicional", cor: "bg-[#c44c2a]", badge: "bg-[#c44c2a] text-white" },
];

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden min-h-[520px] md:min-h-[600px] flex items-center">
        {/* Background image */}
        <img
          src="/static/mulher-tambor-igreja.jpg"
          alt="Mulher quilombola com turbante florido e tambor ao pôr do sol, com a igreja colonial de Cururupu ao fundo"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d2015]/85 via-[#0d2015]/70 to-[#0d2015]/30" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-16 md:py-24 w-full flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1">
            <h1 className="font-display text-4xl md:text-6xl font-bold text-white leading-tight drop-shadow">
              Bem-vindo ao<br />
              <span className="text-[#f5c842]">Mapa das Vozes!</span>
            </h1>
            <p className="mt-4 text-green-100 text-lg max-w-xl leading-relaxed">
              Uma plataforma colaborativa que mapeia as manifestações culturais, os saberes, as memórias e as histórias dos municípios do Maranhão.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/mapa"
                className="inline-flex items-center gap-2 bg-[#f5c842] text-[#1a3a2a] px-6 py-3 rounded-sm font-bold hover:bg-[#e0b52e] transition-colors text-base shadow-lg"
              >
                <MapIcon className="w-5 h-5" />
                Explorar o Mapa Interativo
              </Link>
              <Link
                to="/saberes"
                className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-sm font-semibold hover:bg-white/15 transition-colors text-base"
              >
                Compartilhar um Saber
              </Link>
            </div>
          </div>
          {/* Spacer to push text left on desktop */}
          <div className="hidden md:block flex-1" />
        </div>
      </section>

      {/* Feature cards */}
      <section className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {features.map(({ icon: Icon, title, color, desc, link, cta, ctaColor }) => (
              <Link
                key={title}
                to={link}
                className="group border border-gray-100 rounded-lg p-5 hover:shadow-md transition-shadow flex flex-col gap-3"
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color} shrink-0`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-[#1a3a2a] text-base">{title}</h2>
                  <p className="text-gray-600 text-sm mt-1 leading-relaxed">{desc}</p>
                </div>
                <span className={`text-sm font-semibold mt-auto ${ctaColor} group-hover:underline`}>{cta}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Map preview + highlights */}
      <section className="bg-[#f5edd8]/40 py-12">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Map teaser */}
          <div>
            <div className="bg-[#1a3a2a] text-white rounded-t-lg px-5 py-3 flex items-center gap-2">
              <MapIcon className="w-5 h-5 text-[#f5c842]" />
              <span className="font-display font-bold">Mapa Interativo</span>
            </div>
            <div className="border border-gray-200 rounded-b-lg overflow-hidden bg-white">
              <div className="relative h-56 overflow-hidden">
                <img
                  src="/static/mapa-cururupu-mirinzal.jpg"
                  alt="Mapa dos municípios de Cururupu e Mirinzal no Maranhão"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute top-3 right-3 bg-white/90 text-[#1a3a2a] text-xs font-semibold px-2 py-1 rounded shadow">
                  Clique para explorar →
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-3 h-3 rounded-full bg-[#f5c842] inline-block"></span>
                  <span className="text-sm text-gray-700">Cururupu</span>
                </div>
                <p className="text-gray-500 text-xs mb-3">Mais municípios em breve — em expansão!</p>
                <Link
                  to="/mapa"
                  className="inline-flex bg-[#1a3a2a] text-white text-sm px-4 py-2 rounded-sm font-semibold hover:bg-[#2a5a3a] transition-colors"
                >
                  Explorar o Mapa
                </Link>
              </div>
            </div>
          </div>

          {/* Platform highlights */}
          <div>
            <div className="bg-[#1a3a2a] text-white rounded-t-lg px-5 py-3 flex items-center gap-2">
              <StarIcon className="w-5 h-5 text-[#f5c842]" />
              <span className="font-display font-bold">Destaques da Plataforma</span>
            </div>
            <div className="border border-gray-200 rounded-b-lg bg-white p-4 space-y-5">
              {/* Weekly challenge teaser */}
              <div className="bg-[#f5edd8] rounded-lg p-4 flex items-start gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <TrophyIcon className="w-5 h-5 text-[#f5c842]" />
                    <span className="font-bold text-[#1a3a2a] text-sm">Desafio da Semana</span>
                    <span className="bg-[#c44c2a] text-white text-[10px] px-2 py-0.5 rounded-full font-bold">Novo</span>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Responda perguntas sobre as culturas, comunidades e manifestações dos municípios do Maranhão!
                  </p>
                  <Link
                    to="/desafios"
                    className="mt-3 inline-flex bg-[#1a3a2a] text-white text-sm px-4 py-2 rounded-sm font-semibold hover:bg-[#2a5a3a] transition-colors"
                  >
                    Participar do desafio
                  </Link>
                </div>
              </div>

              {/* Manifestações em destaque com fotos reais */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-[#1a3a2a] text-sm">Manifestações Culturais</h3>
                  <Link to="/mapa" className="text-xs text-[#1a6a8a] hover:underline font-medium">Explorar no mapa →</Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-lg overflow-hidden border border-gray-100">
                    <div className="h-24 overflow-hidden">
                      <img src="/static/tambor-crioula-grupo.jpg" alt="Grupo de mulheres tocando Tambor de Crioula em Cururupu" className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2">
                      <p className="font-semibold text-[#1a3a2a] text-xs">Tambor de Crioula</p>
                      <p className="text-gray-500 text-[10px]">Cururupu – MA</p>
                      <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-[#1a3a2a] text-white font-medium">Manifestação Cultural</span>
                    </div>
                  </div>
                  <div className="rounded-lg overflow-hidden border border-gray-100">
                    <div className="h-24 overflow-hidden">
                      <img src="/static/pescador-manguezal.jpg" alt="Pescador em canoa no manguezal — saberes das marés" className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2">
                      <p className="font-semibold text-[#1a3a2a] text-xs">Saberes das Marés</p>
                      <p className="text-gray-500 text-[10px]">Cururupu – MA</p>
                      <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-[#1a6a8a] text-white font-medium">Saber Tradicional</span>
                    </div>
                  </div>
                  <div className="rounded-lg overflow-hidden border border-gray-100">
                    <div className="h-24 overflow-hidden">
                      <img src="/static/igreja-colonial.jpg" alt="Igreja colonial de Cururupu — patrimônio histórico" className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2">
                      <p className="font-semibold text-[#1a3a2a] text-xs">Patrimônio Colonial</p>
                      <p className="text-gray-500 text-[10px]">Cururupu – MA</p>
                      <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-[#c44c2a] text-white font-medium">Patrimônio Histórico</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
