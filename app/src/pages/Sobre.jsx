import MapIcon from "icon:map";
import BookOpenIcon from "icon:book-open";
import TrophyIcon from "icon:trophy";
import UsersIcon from "icon:users";
import HeartIcon from "icon:heart";
import ShieldIcon from "icon:shield";

const secoes = [
  {
    icon: MapIcon,
    titulo: "O que é o Mapa das Vozes?",
    texto:
      "O Mapa das Vozes é uma plataforma colaborativa criada para mapear, preservar e celebrar as manifestações culturais, os saberes tradicionais, as memórias e as histórias dos municípios do Maranhão. Começando por Cururupu, o projeto cresce com o objetivo de alcançar todo o estado.",
    cor: "bg-[#1a3a2a] text-white",
    icoCor: "text-[#f5c842]",
  },
  {
    icon: HeartIcon,
    titulo: "Para quem foi feito?",
    texto:
      "A plataforma foi desenvolvida com e para a comunidade escolar — estudantes, professores, pesquisadores e moradores que desejam valorizar a identidade cultural local. É um espaço de encontro entre gerações, onde o passado e o presente se conectam.",
    cor: "bg-[#f5edd8]",
    icoCor: "text-[#c44c2a]",
  },
  {
    icon: BookOpenIcon,
    titulo: "Como funciona?",
    texto:
      "A plataforma oferece quatro grandes seções: o Mapa Interativo, onde você encontra informações sobre comunidades quilombolas, indígenas e manifestações culturais de cada município; os Saberes Locais, onde a comunidade compartilha suas histórias; os Desafios Semanais, com perguntas sobre a cultura regional; e a área de Personagens, onde guardiões da cultura ganham vida.",
    cor: "bg-white border border-gray-200",
    icoCor: "text-[#4a2a7a]",
  },
  {
    icon: TrophyIcon,
    titulo: "Desafios e Moedas Culturais",
    texto:
      "Toda semana, novos desafios com perguntas sobre os municípios são publicados. Ao acertar, você acumula moedas culturais — uma bonificação pelo seu aprendizado. No futuro, essas moedas poderão desbloquear conteúdos exclusivos e interações com os personagens da plataforma.",
    cor: "bg-[#fff8ee] border border-[#f5c842]/30",
    icoCor: "text-[#f5c842]",
  },
  {
    icon: UsersIcon,
    titulo: "Curadoria de conteúdo",
    texto:
      "Os saberes e histórias enviados pela comunidade passam por uma curadoria feita pela equipe do projeto antes de serem publicados. Isso garante a qualidade, o respeito e a integridade das informações compartilhadas na plataforma.",
    cor: "bg-[#e8f5e9] border border-green-200",
    icoCor: "text-green-700",
  },
  {
    icon: ShieldIcon,
    titulo: "Base legal",
    texto:
      "O projeto está em consonância com as Leis nº 10.639/2003 e nº 11.645/2008, que tornam obrigatório o ensino de história e cultura afro-brasileira e indígena nas escolas. O Mapa das Vozes é uma ferramenta viva para a implementação dessas diretrizes.",
    cor: "bg-[#1a6a8a] text-white",
    icoCor: "text-white",
  },
];

export default function Sobre() {
  return (
    <main>
      {/* Hero banner */}
      <div className="relative h-56 md:h-72 overflow-hidden">
        <img
          src="/static/igreja-colonial.jpg"
          alt="Igreja colonial de Cururupu com palmeiras — patrimônio histórico e cultural do Maranhão"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d2015]/85 via-[#0d2015]/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 px-6 py-5 text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white drop-shadow leading-tight">
            Sobre o Projeto
          </h1>
          <p className="text-green-100 text-sm md:text-base mt-2 max-w-xl mx-auto">
            Conheça a missão, o funcionamento e os valores que guiam o Mapa das Vozes.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">

      {/* Photo gallery */}
      <div className="grid grid-cols-2 gap-3 mb-10">
        <div className="rounded-xl overflow-hidden h-44">
          <img src="/static/tambor-crioula-grupo.jpg" alt="Grupo de mulheres tocando Tambor de Crioula em celebração cultural" className="w-full h-full object-cover" />
        </div>
        <div className="rounded-xl overflow-hidden h-44">
          <img src="/static/mulher-tambor-igreja.jpg" alt="Mulher quilombola ao pôr do sol com a Igreja de Cururupu ao fundo" className="w-full h-full object-cover object-top" />
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-5">
        {secoes.map(({ icon: Icon, titulo, texto, cor, icoCor }) => (
          <div key={titulo} className={`rounded-xl p-6 md:p-8 ${cor}`}>
            <div className="flex items-start gap-4">
              <div className={`shrink-0 mt-1 ${icoCor}`}>
                <Icon className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-display font-bold text-xl mb-2">{titulo}</h2>
                <p className="leading-relaxed text-sm md:text-base opacity-90">{texto}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quote */}
      <div className="mt-12 bg-[#1a3a2a] rounded-2xl p-8 text-center text-white">
        <blockquote className="font-display text-2xl font-bold text-[#f5c842] leading-relaxed">
          "Nossas vozes constroem memórias.<br />
          Nossas memórias constroem o futuro."
        </blockquote>
        <p className="mt-4 text-green-300 text-sm">Mapa das Vozes — Maranhão, 2026</p>
      </div>
      </div>
    </main>
  );
}
