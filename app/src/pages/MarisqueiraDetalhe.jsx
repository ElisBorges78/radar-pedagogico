import { useParams, Link } from 'react-router';
import Acervo from '../components/Acervo.jsx';
import { marisqueiras } from '../data/marisqueiras.js';

export default function MarisqueiraDetalhe() {
  const { id } = useParams();
  const m = marisqueiras.find((x) => x.id === id);

  if (!m) {
    return (
      <main className="bg-ocean-950 min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <p className="text-ocean-300 font-body text-xl mb-4">História não encontrada.</p>
          <Link to="/marisqueiras" className="text-sand-400 hover:text-sand-300 font-body underline">
            ← Voltar para as marisqueiras
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-ocean-950 min-h-screen pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/marisqueiras"
          className="inline-flex items-center gap-2 text-ocean-400 hover:text-ocean-300 font-body text-sm mb-10 transition-colors"
        >
          ← Voltar
        </Link>

        {/* Hero da marisqueira */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-16">
          <div className="rounded-2xl overflow-hidden aspect-square md:aspect-auto">
            <img
              src={m.foto}
              alt={`Retrato de ${m.nome}, marisqueira de Cururupu`}
              className="w-full h-full object-cover"
              style={m.posicaoFoto ? { objectPosition: m.posicaoFoto } : undefined}
            />
          </div>
          <div className="flex flex-col justify-center">
            <div className="text-sand-400 text-xs font-body uppercase tracking-widest mb-2">
              🐚 Marisqueira de Cururupu
            </div>
            <h1 className="font-display font-black text-4xl sm:text-5xl text-white mb-2">
              {m.nome}
            </h1>
            <p className="font-display italic text-xl text-ocean-300 mb-6">{m.mensagem ? m.apelido : `"${m.apelido}"`}</p>
            <h2 className="font-display font-bold text-sand-300 text-xl mb-3">Minha história</h2>
            <blockquote className="border-l-4 border-sand-500 pl-4">
              <p className="text-white font-body text-lg leading-relaxed italic">
                "{m.historia}"
              </p>
            </blockquote>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Relação com a maré */}
          <section className="bg-ocean-900 border border-ocean-700 rounded-2xl p-6">
            <div className="text-2xl mb-3">🌊</div>
            <h2 className="font-display font-bold text-white text-2xl mb-4">
              Minha relação com a maré
            </h2>
            <p className="text-ocean-200 font-body leading-relaxed">{m.relacaoMare}</p>
          </section>

          {/* Saberes */}
          <section className="bg-ocean-900 border border-ocean-700 rounded-2xl p-6">
            <div className="text-2xl mb-3">🐚</div>
            <h2 className="font-display font-bold text-white text-2xl mb-4">Meus saberes</h2>
            <ul className="space-y-2">
              {m.saberes.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-ocean-200 font-body text-sm">
                  <span className="text-sand-400 mt-0.5 shrink-0">▸</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {m.mensagem && (
          <section className="mt-8 bg-ocean-900 border border-sand-500/40 rounded-2xl p-6 sm:p-8">
            <div className="text-2xl mb-3">💬</div>
            <h2 className="font-display font-bold text-white text-2xl mb-4">Minha mensagem</h2>
            <blockquote className="border-l-4 border-sand-500 pl-4">
              <div className="space-y-4">
                {m.mensagem.map((par, i) => (
                  <p key={i} className="text-white font-body text-lg leading-relaxed italic">{par}</p>
                ))}
              </div>
            </blockquote>
            {m.fraseFinal && (
              <p className="mt-6 font-display italic text-xl text-sand-300">"{m.fraseFinal}" <span aria-hidden="true">❤️</span></p>
            )}
          </section>
        )}

        {/* Linhagem */}
        {m.linhagem.length > 0 && (
        <section className="mt-8 bg-ocean-900 border border-ocean-700 rounded-2xl p-6">
          <div className="text-2xl mb-3">👵🏽</div>
          <h2 className="font-display font-bold text-white text-2xl mb-6">Quem me ensinou?</h2>
          <div className="flex flex-wrap items-center gap-3">
            {m.linhagem.map((pessoa, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`px-4 py-2 rounded-full text-sm font-body font-medium border ${
                  i === Math.floor(m.linhagem.length / 2)
                    ? 'bg-sand-500 border-sand-400 text-ocean-950 font-bold'
                    : 'bg-ocean-800 border-ocean-600 text-ocean-200'
                }`}>
                  {pessoa}
                </div>
                {i < m.linhagem.length - 1 && (
                  <span className="text-ocean-500 text-xl">→</span>
                )}
              </div>
            ))}
          </div>
          <p className="text-ocean-400 text-xs font-body mt-4">
            A transmissão de saberes entre gerações — a essência do MARÉTEC.
          </p>
        </section>
        )}

        <div className="-mx-4 sm:-mx-6 lg:-mx-8">
          <Acervo secao={`marisqueira-${id}`} titulo={`Fotos e vídeos de ${m.nome}`} subtitulo="Registros enviados pelo projeto" />
        </div>

        {/* Navegação para outras marisqueiras */}
        <div className="mt-12 text-center">
          <p className="text-ocean-400 font-body text-sm mb-4">Conheça outras histórias</p>
          <div className="flex flex-wrap justify-center gap-3">
            {marisqueiras.filter((x) => x.id !== id).map((x) => (
              <Link
                key={x.id}
                to={`/marisqueiras/${x.id}`}
                className="px-4 py-2 bg-ocean-900 border border-ocean-700 hover:border-sand-500 text-ocean-200 hover:text-white font-body text-sm rounded-full transition-all"
              >
                {x.nome}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
