import { useState } from "react";
import MapPinIcon from "icon:map-pin";
import UsersIcon from "icon:users";
import MusicIcon from "icon:music";
import ChevronRightIcon from "icon:chevron-right";
import XIcon from "icon:x";
import GlobeIcon from "icon:globe";
import LandmarkIcon from "icon:landmark";

const municipios = {
  cururupu: {
    nome: "Cururupu",
    estado: "Maranhão",
    descricao:
      "Município litorâneo do Maranhão, no Litoral Ocidental, com influência indígena, africana e europeia, manguezais, ilhas e o único sotaque de Bumba-meu-boi de Costa de Mão do Brasil.",
    comunidades: [
      {
        tipo: "Quilombola",
        nome: "Comunidade Quilombola de Mamangal",
        desc: "Comunidade de descendentes de africanos que mantém vivas tradições culturais e modos de vida ancestrais.",
      },
      {
        tipo: "Quilombola",
        nome: "Comunidade do Boqueirão",
        desc: "Uma das mais antigas comunidades remanescentes de quilombos da região, guardiã de saberes tradicionais.",
      },
      {
        tipo: "Indígena",
        nome: "Povos da Costa Maranhense",
        desc: "Comunidades indígenas que habitam a costa do Maranhão, com saberes sobre o mar, a pesca e a natureza.",
      },
    ],
    manifestacoes: [
      {
        nome: "Bumba-meu-boi de Costa de Mão",
        desc: "O sotaque de Cururupu, único no Brasil. Também há o Boi de Zabumba (Ponta dos Almeidas e Boa Vista) e o novo Boi Bumbá, com influência amazônica.",
        emoji: "🐂",
      },
      {
        nome: "Tambor de Crioula",
        desc: "Dança circular afro-brasileira com tambores e cantos, praticada principalmente em festas religiosas.",
        emoji: "🥁",
      },
      {
        nome: "Quadrilhas, Coco, Carimbó e Dança Portuguesa",
        desc: "Danças populares com influência indígena, africana e europeia que animam as festas do município.",
        emoji: "💃",
      },
      {
        nome: "Carnaval",
        desc: "Escolas de samba (sede, povoados e praias), bandinha, blocos tradicionais, blocos afros e blocos organizados.",
        emoji: "🎭",
      },
      {
        nome: "Festas religiosas",
        desc: "Festa de São João (padroeiro da cidade), São Benedito (a mais popular), São Jorge e São Pedro em Guajerutiua. Também a Caixa do Divino, procissões, louvações e pagamento de promessas.",
        emoji: "⛪",
      },
      {
        nome: "Terreiros, pajelança e mina",
        desc: "Entre os adeptos de várias religiões, os terreiros homenageiam principalmente Santa Bárbara e São Sebastião.",
        emoji: "🕯️",
      },
      {
        nome: "Culinária",
        desc: "Peixada, camaroada, juçara com farinha e camarão ou peixe assado, caranguejo com arroz de toicinho e peixe frito com arroz de urucum.",
        emoji: "🍲",
      },
      {
        nome: "Saberes das Marés",
        desc: "Conhecimentos tradicionais sobre as marés, a pesca e o ecossistema costeiro, passados de geração em geração.",
        emoji: "🌊",
      },
    ],
    historia: [
      {
        titulo: "Os Tupinambás e a colonização",
        itens: [
          "No século XVII, franceses (1613) e depois portugueses (1619), comandados por Bento Maciel Parente, perseguiram e exterminaram os Tupinambás, que ocupavam a região da Baía de São Marcos (São Luís) até o Pará, passando por Alcântara, Cururupu e Turiaçu.",
          "A taba dos Tupinambás do território de Cururupu foi destruída e seu cacique, Cabelo de Velha (apelido dado pelos portugueses), foi assassinado.",
        ],
      },
      {
        titulo: "Fazendas e povoamento africano",
        itens: [
          "Os portugueses e seus descendentes cultivaram arroz, mandioca (farinha) e cana (açúcar e cachaça).",
          "Para impulsionar as fazendas, foram trazidos africanos escravizados, direto da costa do Douro e do Daomé (Guiné, África).",
          "Os africanos foram fundamentais para o povoamento: constituíram famílias e deram origem aos povoados que hoje são comunidades quilombolas.",
        ],
      },
      {
        titulo: "As origens do nome",
        itens: [
          "A lenda: Cururu, cacique dos Tupinambás, + pu, o som da arma que o matou. A versão faz sentido pela batalha sangrenta entre as tropas de Bento Maciel Parente e os Tupinambás.",
          "Uma fazenda às margens do rio Cururupu teria dado nome à vila.",
          "A origem tupi: cururu (sapo grande) + pu (barulho, cantiga) — “sapo grande cantando”.",
        ],
      },
      {
        titulo: "Linha do tempo",
        itens: [
          "1816–1835: era o 3º Distrito de Guimarães, conhecido como 3º Distrito de Cabelo de Velha.",
          "08/05/1835: criada a freguesia de São João de Cururupu. Primeiro vigário: Pe. João Possidônio Barbosa.",
          "03/10/1841: criada a Vila de Cururupu, com sede no porto de São João, desmembrada de Guimarães.",
          "03/02/1842: primeiras eleições municipais; primeiro presidente da Câmara: Joaquim da Silva Reis.",
          "18/05/1858: instalada a primeira Câmara de Vereadores.",
          "28/05/1861: limites com Guimarães fixados pelos rios Uru e Urumirim.",
          "1890–1891: formação judiciária; Comarca de 1ª Entrância instalada em 05/01/1891.",
          "09/03/1920: elevada à categoria de cidade, pelo governador Urbano Santos.",
          "11/11/1948: conquista a autonomia municipal. Em 1961 perde território com a criação de Bacuri e em 1994 com Serrano do Maranhão.",
          "2017–2020: Rosária de Fátima Chaves é a primeira prefeita eleita do município.",
        ],
      },
      {
        titulo: "Símbolos de Cururupu",
        itens: [
          "Bandeira: idealizada pelo promotor Djalma dos Santos Frazão. O triângulo branco simboliza a entrada da baía de Mangunça; três círculos (verde, amarelo e azul) identificam o município brasileiro; no centro, um bastardo, embarcação típica da pesca. As cores vermelha, branca e preta representam o indígena, o colonizador português e o africano.",
          "Brasão: criado em 1975 por estudantes (Rosilene Ferreira, Fátima Reis Silva, Dagmar Costa, Eunice Loide e Maria Augusta Louzeiro Monteiro). Traz peixe, mandioca e babaçu (principais fontes econômicas), uma estrela para os vultos históricos e a data 03/10/1841.",
          "Hino: letra e música de Djalma dos Santos Frazão, com arranjo de Ezequiel Antônio Silva.",
        ],
      },
      {
        titulo: "Praças da cidade",
        itens: [
          "Praça João Vieira (Praça Matriz): fica a Igreja Matriz de São João Batista, padroeiro da cidade, com um cruzeiro e um obelisco do 1º centenário.",
          "Praça Siqueira Campos (Praça de São Benedito): no bairro de São Benedito, junto à igreja do santo.",
          "Praça do Sesquicentenário: em frente ao aeroporto, entre os bairros Taguatinga e Jacaré.",
          "Praça Aquiles Lisboa: no porto São João (rampa), em homenagem ao médico, prefeito e governador.",
          "Praça Dô Carvalho (Praça do Folclore): no centro, palco de eventos festivos, religiosos e culturais.",
        ],
      },
      {
        titulo: "Pessoas ilustres",
        itens: [
          "Achiles Lisboa: médico, botânico e poeta; prefeito e governador do Maranhão.",
          "Antônio Dino: médico e governador do Maranhão.",
          "Silvestre Fernandes: professor e autor de livros didáticos.",
          "Vilela de Abreu: jornalista e poeta.",
          "Cesário Coimbra: médico, secretário estadual de saúde e deputado federal.",
          "José Ribamar Seguins: promotor que fundou o Centro Cultural e Artístico Professor Silvestre Fernandes, a Escola Normal Regional e o Ginásio Cururupuense.",
          "Manoel Assunção da Costa Goulart: operário artífice, poeta, escritor, pesquisador, historiador e vereador.",
          "Sisino da Silva Cunha: professor e historiador.",
          "Manoel Braga Ribeiro da Cruz (Manduca Ribeiro): fazendeiro da fazenda Aliança, da cachaça Aliança.",
          "Joana Batista Dias, professora; José Pires da Fonseca, juiz e prefeito; Edmundo Silva, Valdir Ribeiro e José Francisco Pestana, entre outros educadores que foram prefeitos.",
          "Rosário de Fátima Chaves: professora e primeira mulher a comandar o executivo municipal.",
        ],
      },
    ],
    geografia: [
      {
        titulo: "Origem do nome",
        itens: [
          "Uma das versões vem do tupi: cururu (sapo grande) + pu (som, barulho, cantiga). Cururupu significa “o sapo que canta”. Veja outras versões na aba História.",
          "Outra versão: a vila recebeu o nome de uma fazenda às margens do rio Cururupu.",
        ],
      },
      {
        titulo: "Localização e limites",
        itens: [
          "Região Nordeste, Maranhão — Mesorregião Norte Maranhense, Microrregião Litoral Ocidental Maranhense.",
          "Bioma Amazônico, no Hemisfério Sul e Ocidental.",
          "Norte: Oceano Atlântico. Oeste: Apicum-Açu, Bacuri e Serrano do Maranhão. Sul: Mirinzal. Leste: Porto Rico do Maranhão.",
        ],
      },
      {
        titulo: "Território e população",
        itens: [
          "Área de 1.257,608 km², com uma porção continental e outra insular.",
          "Povoados principais: Aliança, Aquiles Lisboa, Entre Rios, Fortaleza, Rumo e Tapera de Baixo.",
          "Ilhas: Bate Vento, Caçacueira, Guajerutiua, Lençóis, Mangunça, Peru, São Lucas e Valha-me-Deus.",
          "32.652 habitantes (censo 2010): 68,16% na zona urbana e 31,84% na rural. Densidade de 34,8 hab./km². IDHM 0,612.",
        ],
      },
      {
        titulo: "Clima",
        itens: [
          "Tropical e úmido, com média de 26 °C (de 20 °C a 32 °C) e altitude média de 6 metros.",
          "Período chuvoso de janeiro a junho e estiagem de julho a dezembro. Chuva média anual de 1.600 a 2.000 mm.",
          "Meses mais quentes: dezembro e janeiro. Mais chuvosos: março e abril.",
        ],
      },
      {
        titulo: "Vegetação, rios e relevo",
        itens: [
          "Manguezais, babaçuais, restinga nas praias e dunas, mata de igapó (juçarais, buritizais e guarimanzais) e manchas de floresta amazônica.",
          "Rios Cururupu, Liconde, Uru-mirim (que separa Cururupu de Mirinzal), Entre Rios, Toma Juçara, Santa Maria e Estiva. Lagos Jamari, Carioca e Junco.",
          "Baías de Guajerutiua, Caçacueira, Capim, Lençóis e Cabelo de Velha, onde desemboca o rio Cururupu.",
          "Planície litorânea com praias, ilhas, dunas e morros — o morro da Bandeira (praia de Mangunça) e o morro dos Três Irmãos (praia de Bate Vento, onde fica o Farol de São João).",
        ],
      },
      {
        titulo: "Economia",
        itens: [
          "Já foi movida por fazendas de cana-de-açúcar (cachaça e açúcar) e mandioca (farinha). Hoje se baseia na pesca, na agricultura familiar e de subsistência.",
          "Agricultura: mandioca (farinha), milho, arroz, frutas, verduras e legumes, no sistema de roça.",
          "Pesca artesanal de peixes, camarão, caranguejo e sururu (este quase extinto pela pesca predatória). Parte da produção segue para Mirinzal, Central, São Luís e Pará.",
          "Indústria de pequeno porte (farinha, gelo, padarias, estaleiros, madeireiras, móveis) e comércio forte, que atende também a região.",
        ],
      },
      {
        titulo: "Desafios ambientais",
        itens: [
          "Desmatamento e queimadas para a roça e para a exploração ilegal de madeira.",
          "Lixo nas ruas, em áreas de mangue e margens de rios; lixão a céu aberto.",
          "Poluição sonora e queima de lixo nos quintais.",
        ],
      },
    ],
  },
  mirinzal: {
    nome: "Mirinzal",
    estado: "Maranhão",
    descricao:
      "Município da Baixada Maranhense, vizinho de Cururupu, com rica herança cultural afro-indígena e ecossistemas de manguezais e reentrâncias.",
    comunidades: [
      {
        tipo: "Quilombola",
        nome: "Comunidades Quilombolas de Mirinzal",
        desc: "Comunidades remanescentes de quilombos que preservam tradições africanas e modos de vida ligados à terra e ao rio.",
      },
      {
        tipo: "Indígena",
        nome: "Povos das Reentrâncias Maranhenses",
        desc: "Povos originários da região das reentrâncias, com saberes ancestrais sobre os mangues, a pesca artesanal e os ciclos da natureza.",
      },
    ],
    manifestacoes: [
      {
        nome: "Tambor de Crioula",
        desc: "Manifestação afro-brasileira presente também em Mirinzal, com variações locais nos ritmos e nas letras das cantigas.",
        emoji: "🥁",
      },
      {
        nome: "Festa do Divino",
        desc: "Celebração religiosa e cultural popular, com procissões, músicas e comidas típicas que reúnem toda a comunidade.",
        emoji: "🕊️",
      },
      {
        nome: "Pesca Artesanal",
        desc: "Saber tradicional transmitido por gerações — técnicas de pesca nos manguezais e reentrâncias que alimentam e identificam o povo de Mirinzal.",
        emoji: "🎣",
      },
    ],
  },
};

function MapView({ onSelect, selected }) {
  return (
    <div className="relative rounded-xl overflow-hidden shadow-md border border-gray-200" style={{ minHeight: 340 }}>
      {/* Real map image as base */}
      <img
        src="/static/mapa-cururupu-mirinzal.jpg"
        alt="Mapa dos municípios de Cururupu e Mirinzal no Maranhão"
        className="w-full object-cover"
        style={{ minHeight: 340, maxHeight: 420 }}
      />

      {/* Clickable overlay for Cururupu — over the left/orange area */}
      <button
        onClick={() => onSelect("cururupu")}
        aria-label="Explorar Cururupu"
        className={`absolute cursor-pointer rounded-lg transition-all ${
          selected === "cururupu"
            ? "ring-4 ring-[#f5c842] ring-offset-1"
            : "hover:ring-4 hover:ring-[#f5c842]/70"
        }`}
        style={{ top: "18%", left: "12%", width: "38%", height: "55%" }}
      />

      {/* Clickable overlay for Mirinzal — over the right/green area */}
      <button
        onClick={() => onSelect("mirinzal")}
        aria-label="Explorar Mirinzal"
        className={`absolute cursor-pointer rounded-lg transition-all ${
          selected === "mirinzal"
            ? "ring-4 ring-[#2a9a2a] ring-offset-1"
            : "hover:ring-4 hover:ring-[#2a9a2a]/70"
        }`}
        style={{ top: "22%", left: "52%", width: "36%", height: "50%" }}
      />

      {/* Tooltip hint */}
      {!selected && (
        <div className="absolute top-3 right-3 bg-white/95 rounded-lg px-3 py-2 text-xs text-[#1a3a2a] font-medium shadow-md pointer-events-none">
          👆 Clique em <strong>Cururupu</strong> ou <strong>Mirinzal</strong>
        </div>
      )}

      {/* Selected highlight badge */}
      {selected && (
        <div className={`absolute top-3 left-3 rounded-lg px-3 py-1 text-xs font-bold shadow ${
          selected === "cururupu" ? "bg-[#f5c842] text-[#1a3a2a]" : "bg-[#2a6a2a] text-white"
        }`}>
          📍 {selected === "cururupu" ? "Cururupu" : "Mirinzal"} selecionado
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 bg-white/90 px-4 py-2 flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#f5a422] inline-block border border-[#8a5200]"></span>
          <span className="text-[#1a3a2a] font-medium">Cururupu</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#2a6a2a] inline-block border border-[#1a4a1a]"></span>
          <span className="text-[#1a3a2a] font-medium">Mirinzal</span>
        </div>
      </div>
    </div>
  );
}

export default function MapaInterativo() {
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState("comunidades");

  const data = selected ? municipios[selected] : null;
  const tabAtual = (tab === "geografia" || tab === "historia") && data && !data[tab] ? "comunidades" : tab;

  return (
    <main className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-[#1a3a2a]">Mapa Interativo</h1>
        <p className="text-gray-600 mt-2 text-base">
          Clique em um município para conhecer suas comunidades e manifestações culturais.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Map */}
        <div>
          <MapView onSelect={setSelected} selected={selected} />
          <p className="text-xs text-gray-400 mt-2 text-center">
            Mapa ilustrativo — expansão para outros municípios em breve
          </p>
        </div>

        {/* Info panel */}
        {!data ? (
          <div className="bg-[#f5edd8] rounded-xl p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[280px]">
            <MapPinIcon className="w-14 h-14 text-[#c44c2a] opacity-50" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#1a3a2a]">Selecione um município</h2>
              <p className="text-gray-600 mt-2 text-sm">
                Clique em <strong>Cururupu</strong> ou <strong>Mirinzal</strong> no mapa para ver as comunidades e manifestações culturais de cada município.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-[#1a3a2a] text-white px-6 py-4 flex items-start justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold">{data.nome}</h2>
                <p className="text-green-300 text-sm">{data.estado}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-white/70 hover:text-white mt-1"
                aria-label="Fechar"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 text-sm px-6 py-4 border-b border-gray-100">{data.descricao}</p>

            {/* Tabs */}
            <div className="flex overflow-x-auto border-b border-gray-200" role="tablist">
              <button
                onClick={() => setTab("comunidades")}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap min-h-11 ${
                  tabAtual === "comunidades"
                    ? "border-[#1a3a2a] text-[#1a3a2a]"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <UsersIcon className="w-4 h-4" />
                Comunidades
              </button>
              <button
                onClick={() => setTab("manifestacoes")}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap min-h-11 ${
                  tabAtual === "manifestacoes"
                    ? "border-[#c44c2a] text-[#c44c2a]"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <MusicIcon className="w-4 h-4" />
                Manifestações
              </button>
              {data.historia && (
                <button
                  onClick={() => setTab("historia")}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap min-h-11 ${
                    tabAtual === "historia"
                      ? "border-[#c44c2a] text-[#c44c2a]"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <LandmarkIcon className="w-4 h-4" />
                  História
                </button>
              )}
              {data.geografia && (
                <button
                  onClick={() => setTab("geografia")}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap min-h-11 ${
                    tabAtual === "geografia"
                      ? "border-[#1a3a2a] text-[#1a3a2a]"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <GlobeIcon className="w-4 h-4" />
                  Geografia
                </button>
              )}
            </div>

            <div className="p-4 space-y-3 max-h-[28rem] overflow-y-auto">
              {tabAtual === "comunidades" && (
                <>
                  {/* Fotos da região */}
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <div className="rounded-lg overflow-hidden h-28">
                      <img src="/static/mulher-tambor-igreja.jpg" alt="Mulher quilombola ao pôr do sol em Cururupu" className="w-full h-full object-cover object-top" />
                    </div>
                    <div className="rounded-lg overflow-hidden h-28">
                      <img src="/static/pescador3.jpg" alt="Pescador em canoa nos manguezais de Cururupu" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  {data.comunidades.map((c) => (
                    <div key={c.nome} className="bg-[#f5edd8]/60 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            c.tipo === "Quilombola"
                              ? "bg-[#1a3a2a] text-white"
                              : "bg-[#4a2a7a] text-white"
                          }`}
                        >
                          {c.tipo}
                        </span>
                      </div>
                      <h3 className="font-semibold text-[#1a3a2a] text-sm">{c.nome}</h3>
                      <p className="text-gray-600 text-xs mt-1 leading-relaxed">{c.desc}</p>
                    </div>
                  ))}
                </>
              )}

              {tabAtual === "historia" && data.historia && (
                <>
                  {data.historia.map((g) => (
                    <section key={g.titulo} className="bg-[#fff8ee] rounded-lg p-4">
                      <h3 className="font-display font-bold text-[#1a3a2a] text-sm mb-2">{g.titulo}</h3>
                      <ul className="space-y-1.5 list-disc pl-4">
                        {g.itens.map((it) => (
                          <li key={it} className="text-gray-700 text-xs leading-relaxed">{it}</li>
                        ))}
                      </ul>
                    </section>
                  ))}
                  <p className="text-[11px] text-gray-500">Fonte: Resumo Histórico de Cururupu, adaptado de Seu-R Black, com base na Secretaria de Educação do Maranhão, no Dicionário Histórico-Geográfico da Província do Maranhão (1870) e no IBGE.</p>
                </>
              )}

              {tabAtual === "geografia" && data.geografia && (
                <>
                  {data.geografia.map((g) => (
                    <section key={g.titulo} className="bg-[#f5edd8]/60 rounded-lg p-4">
                      <h3 className="font-display font-bold text-[#1a3a2a] text-sm mb-2">{g.titulo}</h3>
                      <ul className="space-y-1.5 list-disc pl-4">
                        {g.itens.map((it) => (
                          <li key={it} className="text-gray-700 text-xs leading-relaxed">{it}</li>
                        ))}
                      </ul>
                    </section>
                  ))}
                  <p className="text-[11px] text-gray-500">Fonte: Resumo Geográfico de Cururupu (dados do IBGE, censo 2010).</p>
                </>
              )}

              {tabAtual === "manifestacoes" && (
                <>
                  {/* Fotos das manifestações */}
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <div className="rounded-lg overflow-hidden h-28">
                      <img src="/static/tambor-crioula-grupo.jpg" alt="Grupo de mulheres tocando Tambor de Crioula" className="w-full h-full object-cover" />
                    </div>
                    <div className="rounded-lg overflow-hidden h-28">
                      <img src="/static/tambor-grupo2.jpg" alt="Outra vista do grupo tocando tambores em Cururupu" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  {data.manifestacoes.map((m) => (
                    <div key={m.nome} className="bg-[#fff8ee] rounded-lg p-4 flex items-start gap-3">
                      <span className="text-2xl shrink-0">{m.emoji}</span>
                      <div>
                        <h3 className="font-semibold text-[#1a3a2a] text-sm">{m.nome}</h3>
                        <p className="text-gray-600 text-xs mt-1 leading-relaxed">{m.desc}</p>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>

            <div className="px-6 py-4 bg-[#f5edd8]/30 border-t border-gray-100 text-xs text-gray-500 italic">
              * Informações em levantamento — novos dados serão adicionados em breve.
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
