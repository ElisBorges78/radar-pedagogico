import Acervo from "../components/Acervo.jsx";
import { useState } from 'react';
import { receitas, tecnicas } from '../data/saberes.js';
import { Link } from 'react-router';

function ReceitaModal({ receita, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receita-titulo"
    >
      <div
        className="absolute inset-0 bg-ocean-950/90 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative bg-ocean-900 border border-ocean-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto z-10 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-ocean-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-ocean-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-400"
          aria-label="Fechar"
        >
          ✕
        </button>

        <div className="aspect-video overflow-hidden rounded-t-2xl">
          <img
            src={receita.foto}
            alt={receita.nome}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8">
          <div className="text-sand-400 text-xs font-body uppercase tracking-wider mb-2">🍲 Receita Tradicional</div>
          <h2 id="receita-titulo" className="font-display font-bold text-white text-2xl sm:text-3xl mb-6">{receita.nome}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="font-display font-bold text-sand-300 text-lg mb-3">Ingredientes</h3>
              <ul className="space-y-1">
                {receita.ingredientes.map((ing, i) => (
                  <li key={i} className="flex items-start gap-2 text-ocean-200 font-body text-sm">
                    <span className="text-sand-500 shrink-0">•</span>
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display font-bold text-sand-300 text-lg mb-3">Modo de Preparo</h3>
              <p className="text-ocean-200 font-body text-sm leading-relaxed">{receita.preparo}</p>
            </div>
          </div>

          <div className="bg-ocean-950 rounded-xl p-4 border border-ocean-800">
            <p className="text-sand-400 text-xs font-body uppercase tracking-wider mb-1">Quem ensinou essa receita?</p>
            <p className="text-white font-body font-medium">{receita.ensinou}</p>
            <p className="text-ocean-300 font-body text-sm mt-2 leading-relaxed">{receita.historia}</p>
          </div>
          <Acervo compacto secao={`receita-${receita.id}`} titulo="Fotos e vídeos desta receita" />
        </div>
      </div>
    </div>
  );
}

function TecnicaModal({ tecnica, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tecnica-titulo"
    >
      <div
        className="absolute inset-0 bg-ocean-950/90 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative bg-ocean-900 border border-ocean-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto z-10 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-ocean-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-ocean-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-400"
          aria-label="Fechar"
        >
          ✕
        </button>

        <div className="aspect-video overflow-hidden rounded-t-2xl">
          <img
            src={tecnica.foto}
            alt={tecnica.nome}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8">
          <div className="text-sand-400 text-xs font-body uppercase tracking-wider mb-2">🧺 Técnica Tradicional</div>
          <h2 id="tecnica-titulo" className="font-display font-bold text-white text-2xl sm:text-3xl mb-4">{tecnica.nome}</h2>
          <p className="text-ocean-200 font-body text-sm leading-relaxed mb-6">{tecnica.descricao}</p>

          <div className="space-y-4">
            {[
              { label: 'Para que serve', valor: tecnica.paraque },
              { label: 'Como é realizada', valor: tecnica.como },
              { label: 'Quem ensinou', valor: tecnica.ensinou },
              { label: 'Importância', valor: tecnica.importancia },
            ].map(({ label, valor }) => (
              <div key={label} className="bg-ocean-950 rounded-xl p-4 border border-ocean-800">
                <p className="text-sand-400 text-xs font-body uppercase tracking-wider mb-1">{label}</p>
                <p className="text-ocean-200 font-body text-sm leading-relaxed">{valor}</p>
              </div>
            ))}
          </div>
          <Acervo compacto secao={`tecnica-${tecnica.id}`} titulo="Fotos e vídeos desta técnica" />
        </div>
      </div>
    </div>
  );
}

export default function Receitas() {
  const [receitaAberta, setReceitaAberta] = useState(null);
  const [tecnicaAberta, setTecnicaAberta] = useState(null);

  return (
    <main className="bg-ocean-950 min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-block text-sand-400 text-sm font-body uppercase tracking-widest mb-3">
            Receitas, técnicas e conhecimentos transmitidos entre gerações
          </div>
          <h1 className="font-display font-black text-5xl sm:text-6xl text-white mb-6">
            Saberes que se fazem<br />com as Mãos
          </h1>
        </div>

        {/* RECEITAS */}
        <section className="mb-20">
          <h2 className="font-display font-bold text-3xl text-white mb-2 flex items-center gap-3">
            <span>🍲</span> Receitas
          </h2>
          <p className="text-ocean-400 font-body mb-8">
            Pratos tradicionais ensinados de mãe para filha, geração após geração.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {receitas.map((r) => (
              <article key={r.id} className="bg-ocean-900 border border-ocean-700 rounded-2xl overflow-hidden hover:border-sand-500 transition-all duration-300 group">
                <div className="aspect-video overflow-hidden">
                  <img
                    src={r.foto}
                    alt={r.nome}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-display font-bold text-white text-xl mb-2">{r.nome}</h3>
                  <p className="text-ocean-400 text-xs font-body mb-4 italic">
                    Ensinada por: {r.ensinou.split(',')[0]}
                  </p>
                  <button
                    type="button"
                    onClick={() => setReceitaAberta(r.id)}
                    className="w-full bg-ocean-800 hover:bg-ocean-700 border border-ocean-600 hover:border-sand-500 text-ocean-200 hover:text-white font-body text-sm py-2 rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400"
                  >
                    Ver receita completa →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* TÉCNICAS */}
        <section>
          <h2 className="font-display font-bold text-3xl text-white mb-2 flex items-center gap-3">
            <span>🧺</span> Técnicas das Marisqueiras
          </h2>
          <p className="text-ocean-400 font-body mb-8">
            Saberes corporais, aprendidos na prática, que sustentam uma forma de vida.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {tecnicas.map((t) => (
              <article key={t.id} className="bg-ocean-900 border border-ocean-700 rounded-2xl overflow-hidden hover:border-sand-500 transition-all duration-300 group">
                <div className="aspect-video overflow-hidden">
                  <img
                    src={t.foto}
                    alt={t.nome}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-display font-bold text-white text-xl mb-2">{t.nome}</h3>
                  <p className="text-ocean-300 font-body text-sm leading-relaxed mb-4 line-clamp-2">
                    {t.descricao}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTecnicaAberta(t.id)}
                    className="w-full bg-ocean-800 hover:bg-ocean-700 border border-ocean-600 hover:border-sand-500 text-ocean-200 hover:text-white font-body text-sm py-2 rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400"
                  >
                    Ver técnica completa →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Modais */}
      {receitaAberta && (
        <ReceitaModal
          receita={receitas.find((r) => r.id === receitaAberta)}
          onClose={() => setReceitaAberta(null)}
        />
      )}
      {tecnicaAberta && (
        <TecnicaModal
          tecnica={tecnicas.find((t) => t.id === tecnicaAberta)}
          onClose={() => setTecnicaAberta(null)}
        />
      )}
      <Acervo secao="receitas" titulo="Receitas em imagens e vídeos" subtitulo="Preparos registrados pelas marisqueiras" />
      <Acervo secao="tecnicas" titulo="Técnicas em imagens e vídeos" subtitulo="O saber-fazer em movimento" />
    </main>
  );
}
