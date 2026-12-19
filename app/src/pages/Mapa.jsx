import Acervo from "../components/Acervo.jsx";
import { useState } from 'react';
import { pontosDoMapa, tiposLegenda } from '../data/mapa.js';

export default function Mapa() {
  const [pontоSelecionado, setPontoSelecionado] = useState(null);
  const ponto = pontosDoMapa.find((p) => p.id === pontоSelecionado);

  return (
    <main className="bg-ocean-950 min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-block text-sand-400 text-sm font-body uppercase tracking-widest mb-3">
            Um território contado por quem vive nele
          </div>
          <h1 className="font-display font-black text-5xl sm:text-6xl text-white mb-6">
            Mapa Vivo
          </h1>
          <p className="text-ocean-300 font-body text-lg max-w-xl mx-auto leading-relaxed">
            Este não é apenas um mapa geográfico — é um mapa de histórias. Cada ponto representa
            o que um lugar significa para as marisqueiras de Cururupu.
          </p>
        </div>

        {/* Legenda */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {tiposLegenda.map((t) => (
            <div
              key={t.tipo}
              className="flex items-center gap-2 bg-ocean-900 border border-ocean-700 px-3 py-1.5 rounded-full text-xs font-body text-ocean-200"
            >
              <span>{t.icone}</span>
              <span>{t.label}</span>
            </div>
          ))}
        </div>

        {/* Mapa interativo */}
        <div className="relative bg-ocean-900 border border-ocean-700 rounded-3xl overflow-hidden" style={{ minHeight: '500px' }}>
          {/* Fundo do mapa estilizado */}
          <div className="absolute inset-0">
            {/* Água */}
            <div className="absolute inset-0 bg-gradient-to-br from-ocean-900 via-ocean-800 to-ocean-950" />
            {/* Massa de terra estilizada */}
            <div
              className="absolute"
              style={{
                left: '15%',
                top: '20%',
                width: '65%',
                height: '60%',
                background: 'rgba(74, 138, 78, 0.15)',
                borderRadius: '40% 60% 55% 45% / 45% 50% 55% 50%',
                border: '1px solid rgba(74, 138, 78, 0.3)',
              }}
            />
            {/* Manguezal textura */}
            <div
              className="absolute"
              style={{
                left: '10%',
                top: '30%',
                width: '30%',
                height: '35%',
                background: 'rgba(46, 82, 48, 0.25)',
                borderRadius: '60% 40% 70% 30% / 50% 60% 40% 50%',
                border: '1px solid rgba(106, 170, 110, 0.2)',
              }}
            />
            {/* Igarapé */}
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 10 50 Q 20 40 30 45 Q 40 50 50 45 Q 60 40 65 60"
                stroke="rgba(37, 99, 168, 0.4)"
                strokeWidth="2"
                fill="none"
                strokeDasharray="3,2"
              />
              <path
                d="M 65 60 Q 70 70 80 65"
                stroke="rgba(37, 99, 168, 0.3)"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>
            {/* Label Cururupu */}
            <div
              className="absolute text-ocean-300 font-display font-bold text-sm opacity-30"
              style={{ left: '42%', top: '48%' }}
              aria-hidden="true"
            >
              CURURUPU
            </div>
          </div>

          {/* Pontos interativos */}
          {pontosDoMapa.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPontoSelecionado(p.id === pontоSelecionado ? null : p.id)}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400 rounded-full group"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              aria-label={`${p.nome} — clique para saber mais`}
            >
              <div
                className="w-5 h-5 rounded-full border-2 border-white/30 group-hover:scale-150 transition-all duration-200 shadow-lg"
                style={{ backgroundColor: p.cor }}
              />
              <div
                className="absolute left-1/2 -translate-x-1/2 top-6 hidden group-hover:block bg-ocean-950/90 text-white text-xs font-body px-2 py-1 rounded-lg whitespace-nowrap backdrop-blur-sm border border-ocean-700"
                aria-hidden="true"
              >
                {p.nome}
              </div>
            </button>
          ))}

          {/* Instrução */}
          <div className="absolute bottom-4 right-4 text-ocean-400 text-xs font-body italic">
            Clique nos pontos para explorar
          </div>
        </div>

        {/* Painel de detalhes */}
        {ponto && (
          <div className="mt-6 bg-ocean-900 border border-ocean-700 rounded-2xl overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="aspect-video md:aspect-auto overflow-hidden">
                <img
                  src={ponto.foto}
                  alt={`Fotografia de ${ponto.nome}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-8">
                <div
                  className="inline-flex items-center gap-2 text-xs font-body px-3 py-1 rounded-full mb-4 border"
                  style={{ backgroundColor: ponto.cor + '22', color: ponto.cor, borderColor: ponto.cor + '55' }}
                >
                  <span>{ponto.icone}</span>
                  <span>{tiposLegenda.find((t) => t.tipo === ponto.tipo)?.label}</span>
                </div>

                <h2 className="font-display font-bold text-white text-2xl sm:text-3xl mb-4">
                  📍 {ponto.nome}
                </h2>

                <p className="text-ocean-300 font-body text-sm leading-relaxed mb-5">
                  {ponto.descricao}
                </p>

                <blockquote className="border-l-4 pl-4 mb-4" style={{ borderColor: ponto.cor }}>
                  <p className="text-white font-body italic leading-relaxed">
                    {ponto.relato}
                  </p>
                </blockquote>
                <p className="text-sand-400 text-sm font-body font-medium mb-6">
                  — {ponto.autora}
                </p>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 bg-ocean-800 hover:bg-ocean-700 border border-ocean-600 text-ocean-200 hover:text-white font-body text-sm px-4 py-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-400"
                    onClick={() => alert('O relato em áudio estará disponível em breve.')}
                    aria-label={`Ouvir relato de ${ponto.autora}`}
                  >
                    🎧 OUVIR RELATO
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 bg-ocean-800 hover:bg-ocean-700 border border-ocean-600 text-ocean-200 hover:text-white font-body text-sm px-4 py-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-400"
                    onClick={() => alert('A história completa estará disponível em breve.')}
                    aria-label={`Conhecer história de ${ponto.nome}`}
                  >
                    📜 CONHECER HISTÓRIA
                  </button>
                </div>
                <Acervo compacto secao={`ponto-${ponto.id}`} titulo="Fotos e vídeos deste lugar" />
              </div>
            </div>
          </div>
        )}

        {/* Lista de todos os pontos */}
        <div className="mt-12">
          <h2 className="font-display font-bold text-white text-2xl mb-6">Todos os lugares</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pontosDoMapa.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPontoSelecionado(p.id)}
                className="text-left bg-ocean-900 border border-ocean-700 hover:border-sand-500 rounded-xl p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: p.cor }}
                    aria-hidden="true"
                  />
                  <span className="text-white font-body font-medium text-sm">📍 {p.nome}</span>
                </div>
                <p className="text-ocean-400 font-body text-xs leading-relaxed pl-6">
                  {p.descricao.slice(0, 80)}...
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
      <Acervo secao="mapa" titulo="Fotos e vídeos do território" subtitulo="Registros dos lugares do Mapa Vivo" />
    </main>
  );
}
