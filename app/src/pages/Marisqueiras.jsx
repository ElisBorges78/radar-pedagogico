import Acervo from "../components/Acervo.jsx";
import { Link } from 'react-router';
import { marisqueiras } from '../data/marisqueiras.js';

export default function Marisqueiras() {
  return (
    <main className="bg-ocean-950 min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-block text-sand-400 text-sm font-body uppercase tracking-widest mb-3">
            Por trás de cada maré, existe uma história
          </div>
          <h1 className="font-display font-black text-5xl sm:text-6xl text-white mb-6">
            Quem são as<br />Marisqueiras?
          </h1>
          <p className="text-ocean-300 font-body text-lg max-w-2xl mx-auto leading-relaxed">
            Mulheres que constroem, com as mãos e com o saber, uma das mais ricas tradições
            culturais do Maranhão. Conheça suas histórias, suas técnicas e suas vozes.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {marisqueiras.map((m) => (
            <Link
              key={m.id}
              to={`/marisqueiras/${m.id}`}
              className="group"
              aria-label={`Conhecer a história de ${m.nome}`}
            >
              <article className="bg-ocean-900 border border-ocean-700 rounded-2xl overflow-hidden hover:border-sand-500 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-ocean-900/50">
                <div className="aspect-square overflow-hidden">
                  <img
                    src={m.foto}
                    alt={`Retrato de ${m.nome}, marisqueira de Cururupu`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    style={m.posicaoFoto ? { objectPosition: m.posicaoFoto } : undefined}
                  />
                </div>
                <div className="p-5">
                  <h2 className="font-display font-bold text-white text-xl mb-1">{m.nome}</h2>
                  <p className="text-ocean-400 text-sm font-body italic mb-3">{m.mensagem ? m.apelido : `"${m.apelido}"`}</p>
                  <p className="text-ocean-300 text-sm font-body line-clamp-3 leading-relaxed">
                    {m.historia.slice(0, 100)}...
                  </p>
                  <div className="mt-4 text-sand-400 text-xs font-body flex items-center gap-1">
                    <span>🐚</span> <span>Marisqueira de Cururupu</span>
                  </div>
                  <div className="mt-3 text-sand-400 text-xs font-body font-semibold group-hover:text-sand-300 transition-colors">
                    Conhecer história →
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </div>
      <Acervo secao="marisqueiras" titulo="Fotos e registros" subtitulo="Imagens e vídeos enviados pelo projeto" />
    </main>
  );
}
