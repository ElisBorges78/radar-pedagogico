import Acervo from "../components/Acervo.jsx";
import { useState } from 'react';
import { saberes } from '../data/saberes.js';

export default function Saberes() {
  const [aberto, setAberto] = useState(null);

  const saber = saberes.find((s) => s.id === aberto);

  return (
    <main className="bg-ocean-950 min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-block text-sand-400 text-sm font-body uppercase tracking-widest mb-3">
            Conhecimentos que podem estar escondidos em uma simples maré
          </div>
          <h1 className="font-display font-black text-5xl sm:text-6xl text-white mb-6">
            Você Sabia?
          </h1>
          <p className="text-ocean-300 font-body text-lg max-w-xl mx-auto leading-relaxed">
            Cada curiosidade aqui está ligada ao que as marisqueiras de Cururupu vivem e
            sabem — conhecimentos nascidos da observação, da prática e da tradição.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {saberes.map((s) => (
            <article
              key={s.id}
              className="bg-ocean-900 border border-ocean-700 rounded-2xl p-6 hover:border-sand-500 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ocean-900/50"
            >
              <div className="text-4xl mb-4">{s.emoji}</div>
              <div className="text-sand-400 text-xs font-body uppercase tracking-wider mb-2">
                VOCÊ SABIA?
              </div>
              <h2 className="font-display font-bold text-white text-2xl mb-3">{s.titulo}</h2>
              <p className="text-ocean-300 font-body text-sm leading-relaxed mb-6">{s.resumo}</p>
              <button
                type="button"
                onClick={() => setAberto(s.id)}
                className="inline-flex items-center gap-1 text-sand-400 hover:text-sand-300 text-sm font-body font-medium border border-ocean-600 hover:border-sand-500 px-4 py-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400"
              >
                SAIBA MAIS →
              </button>
            </article>
          ))}
        </div>

        {/* Modal */}
        {saber && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-titulo"
          >
            <div
              className="absolute inset-0 bg-ocean-950/90 backdrop-blur-sm"
              onClick={() => setAberto(null)}
              aria-hidden="true"
            />
            <div className="relative bg-ocean-900 border border-ocean-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto z-10 shadow-2xl">
              <button
                type="button"
                onClick={() => setAberto(null)}
                className="absolute top-4 right-4 text-ocean-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-ocean-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-400"
                aria-label="Fechar"
              >
                ✕
              </button>

              <div className="aspect-video overflow-hidden rounded-t-2xl">
                <img
                  src={saber.foto}
                  alt={saber.titulo}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8">
                <div className="text-3xl mb-2">{saber.emoji}</div>
                <div className="text-sand-400 text-xs font-body uppercase tracking-wider mb-2">
                  VOCÊ SABIA?
                </div>
                <h2 id="modal-titulo" className="font-display font-bold text-white text-2xl sm:text-3xl mb-4">
                  {saber.titulo}
                </h2>
                <p className="text-ocean-200 font-body leading-relaxed mb-6">{saber.conteudo}</p>

                <blockquote className="border-l-4 border-sand-500 pl-4 mb-2">
                  <p className="text-white font-body italic leading-relaxed">
                    {saber.relato}
                  </p>
                </blockquote>
                <p className="text-sand-400 text-sm font-body font-medium">— {saber.autora}</p>
                <Acervo compacto secao={`saber-${saber.id}`} titulo="Fotos e vídeos desta curiosidade" />
              </div>
            </div>
          </div>
        )}
      </div>
      <Acervo secao="saberes" titulo="Registros do território" subtitulo="Imagens e vídeos da pesquisa de campo" />
    </main>
  );
}
