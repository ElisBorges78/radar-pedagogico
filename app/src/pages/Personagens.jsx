import { useState } from "react";
import StarIcon from "icon:star";
import ShieldIcon from "icon:shield";
import CoinsIcon from "icon:coins";
import ChevronDownIcon from "icon:chevron-down";

const personagens = [
  {
    id: "indigena",
    nome: "Tupã",
    origem: "Guardião Indígena",
    emoji: "🪶",
    imagem3d: "/static/gen_personagem-tupa-3d-22eeeb.webp",
    gradiente: "from-[#2a1a5a] via-[#4a2a7a] to-[#1a3a2a]",
    acento: "#a78bfa",
    acentoEscuro: "#4a2a7a",
    brilho: "shadow-[0_0_40px_rgba(167,139,250,0.4)]",
    moldura: "border-[#a78bfa]/40",
    badge: "bg-[#4a2a7a] text-white",
    historia:
      "Tupã é o guardião dos saberes ancestrais dos povos indígenas do Maranhão. Com seu arco e seus conhecimentos sobre a natureza, a floresta e as estrelas, ele guia os estudantes pelos mistérios da cultura indígena — suas línguas, rituais, plantas medicinais e cosmovisões.",
    poderes: ["Conhecimento das plantas", "Leitura das estrelas", "Línguas ancestrais", "Harmonia com a natureza"],
    moedas: 25,
    desbloqueio: "Responda 3 desafios corretamente",
  },
  {
    id: "quilombola",
    nome: "Dandara",
    origem: "Guardiã Quilombola",
    emoji: "✊",
    imagem3d: "/static/gen_personagem-dandara-3d-ce2395.webp",
    gradiente: "from-[#0d2015] via-[#1a3a2a] to-[#0a3a0a]",
    acento: "#4ade80",
    acentoEscuro: "#1a3a2a",
    brilho: "shadow-[0_0_40px_rgba(74,222,128,0.4)]",
    moldura: "border-[#4ade80]/40",
    badge: "bg-[#1a3a2a] text-white",
    historia:
      "Dandara carrega em seu nome a força das mulheres quilombolas que resistiram e lutaram pela liberdade no Brasil. Guardiã das tradições africanas adaptadas ao solo maranhense, ela ensina sobre os quilombos, a resistência cultural e a riqueza dos saberes afro-brasileiros.",
    poderes: ["Força da resistência", "Saberes afro-brasileiros", "Tradições quilombolas", "Histórias de liberdade"],
    moedas: 25,
    desbloqueio: "Compartilhe uma história nos Saberes Locais",
  },
  {
    id: "africano",
    nome: "Kofi",
    origem: "Guardião Africano",
    emoji: "🌍",
    imagem3d: "/static/gen_personagem-kofi-3d-9f4231.webp",
    gradiente: "from-[#4a1a0a] via-[#c44c2a] to-[#7a2a10]",
    acento: "#fb923c",
    acentoEscuro: "#c44c2a",
    brilho: "shadow-[0_0_40px_rgba(251,146,60,0.4)]",
    moldura: "border-[#fb923c]/40",
    badge: "bg-[#c44c2a] text-white",
    historia:
      "Kofi chegou das costas da África trazendo consigo ritmos, histórias e uma visão de mundo que moldou profundamente a cultura maranhense. Através dele, os estudantes descobrem as raízes africanas do Tambor de Crioula, do Cacuriá e de tantos outros elementos que fazem do Maranhão único.",
    poderes: ["Ritmos e danças africanas", "Histórias da diáspora", "Conexão com o continente", "Cultura oral"],
    moedas: 25,
    desbloqueio: "Acumule 30 moedas culturais",
  },
];

function Personagem3DCard({ p, index }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="relative rounded-3xl overflow-hidden border-2 transition-all duration-500"
      style={{
        borderColor: p.acento + "40",
        animationDelay: `${index * 120}ms`,
      }}
    >
      {/* Dark atmospheric background */}
      <div className={`absolute inset-0 bg-gradient-to-b ${p.gradiente} opacity-95`} />

      {/* Subtle noise texture overlay */}
      <div className="absolute inset-0 opacity-20"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.4'/%3E%3C/svg%3E\")" }} />

      <div className="relative z-10 p-6 flex flex-col items-center text-center">
        {/* Badge */}
        <span className={`${p.badge} text-xs font-bold px-3 py-1 rounded-full mb-4 tracking-wider uppercase`}>
          {p.origem}
        </span>

        {/* 3D Character Image */}
        <div className={`relative w-52 h-52 md:w-60 md:h-60 rounded-2xl overflow-hidden mb-4 border-2 ${p.moldura} ${p.brilho} transition-all duration-500 hover:scale-105`}>
          <img
            src={p.imagem3d}
            alt={`${p.nome} — ${p.origem} em 3D`}
            className="w-full h-full object-cover object-top"
          />
          {/* Inner glow */}
          <div className="absolute inset-0 rounded-2xl"
            style={{ boxShadow: `inset 0 -40px 60px ${p.acentoEscuro}80` }} />
        </div>

        {/* Name */}
        <h2 className="font-display font-bold text-3xl text-white mb-1 drop-shadow-lg">{p.nome}</h2>
        <p className="text-sm mb-4" style={{ color: p.acento }}>{p.emoji} {p.desbloqueio}</p>

        {/* Expand button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-full border transition-all hover:opacity-80"
          style={{ borderColor: p.acento + "60", color: p.acento }}
          aria-expanded={expanded}
        >
          {expanded ? "Fechar" : "Conhecer mais"}
          <ChevronDownIcon className={`w-3.5 h-3.5 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
        </button>

        {/* Expanded content */}
        {expanded && (
          <div className="mt-5 text-left w-full border-t pt-5" style={{ borderColor: p.acento + "30" }}>
            <p className="text-white/80 text-sm leading-relaxed mb-5">{p.historia}</p>

            <h3 className="font-bold text-white text-sm mb-3 flex items-center gap-2">
              <ShieldIcon className="w-4 h-4" style={{ color: p.acento }} />
              Poderes e saberes
            </h3>
            <ul className="space-y-2 mb-5">
              {p.poderes.map(poder => (
                <li key={poder} className="flex items-center gap-2 text-xs text-white/70">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: p.acento }} />
                  {poder}
                </li>
              ))}
            </ul>

            <div className="rounded-xl p-3 flex items-start gap-3"
              style={{ backgroundColor: p.acento + "15", borderLeft: `3px solid ${p.acento}` }}>
              <CoinsIcon className="w-5 h-5 shrink-0 mt-0.5 text-[#f5c842]" />
              <div>
                <p className="text-xs font-bold text-white mb-0.5">Como desbloquear?</p>
                <p className="text-xs text-white/70">{p.desbloqueio}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Personagens() {
  return (
    <main>
      {/* Hero banner */}
      <div className="relative h-56 md:h-64 overflow-hidden">
        <img
          src="/static/danca-festival.jpg"
          alt="Dançarino com cocar colorido em festival cultural afro-brasileiro no Maranhão"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d2015]/90 via-[#0d2015]/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 px-6 py-5 text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white drop-shadow leading-tight">
            Personagens
          </h1>
          <p className="text-green-100 text-sm md:text-base mt-2 max-w-2xl mx-auto">
            Conheça os guardiões culturais do Mapa das Vozes — três personagens que representam as raízes indígenas, quilombolas e africanas do Maranhão.
          </p>
        </div>
      </div>

      <div className="bg-[#0d1a12] py-10 px-4 min-h-screen">
        <div className="max-w-6xl mx-auto">

          {/* Status note */}
          <div className="bg-[#f5c842]/10 border border-[#f5c842]/30 rounded-xl p-4 mb-10 flex items-start gap-3">
            <StarIcon className="w-5 h-5 text-[#f5c842] shrink-0 mt-0.5" />
            <p className="text-sm text-[#f5edd8] leading-relaxed">
              <strong className="text-[#f5c842]">Em desenvolvimento!</strong> Os personagens abaixo são uma prévia — os designs finais e acessórios exclusivos chegam em breve. Acumule moedas culturais nos Desafios Semanais para desbloqueá-los!
            </p>
          </div>

          {/* 3D Character Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {personagens.map((p, i) => (
              <Personagem3DCard key={p.id} p={p} index={i} />
            ))}
          </div>

          {/* Cultural gallery strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
            {[
              { src: "/static/danca-cultural.jpg", alt: "Dançarino com cocar em festival cultural" },
              { src: "/static/tambor-crioula-grupo.jpg", alt: "Grupo de mulheres tocando Tambor de Crioula" },
              { src: "/static/mulher-tambor-igreja.jpg", alt: "Mulher quilombola ao pôr do sol com a Igreja de Cururupu" },
              { src: "/static/pescador-manguezal.jpg", alt: "Pescador em canoa no manguezal do Maranhão" },
            ].map(img => (
              <div key={img.src} className="rounded-xl overflow-hidden h-32 border border-white/10">
                <img src={img.src} alt={img.alt} className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>

          {/* Future note */}
          <div className="text-center bg-[#1a3a2a] rounded-2xl p-8 text-white border border-[#f5c842]/20">
            <div className="text-4xl mb-3">🎨</div>
            <h2 className="font-display font-bold text-xl mb-2 text-[#f5c842]">Os designs finais estão a caminho!</h2>
            <p className="text-green-200 text-sm leading-relaxed max-w-md mx-auto">
              A equipe está criando os visuais únicos de cada personagem e seus acessórios culturais.
              Assim que estiverem prontos, aparecerão aqui para que você possa interagir com eles.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
