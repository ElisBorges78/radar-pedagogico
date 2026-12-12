import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { marisqueiras } from '../data/marisqueiras.js';
import Acervo from '../components/Acervo.jsx';
import { useMidias, fonteVideo } from '../lib/midias.js';


function DocModal({ onClose, doc }) {
  const fonte = doc ? fonteVideo(doc, true) : null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90"
      role="dialog"
      aria-modal="true"
      aria-label={doc?.titulo || 'Documentário Vozes da Maré'}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-10 right-0 text-white/70 hover:text-white text-sm font-body flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded"
          aria-label="Fechar documentário"
        >
          ✕ Fechar
        </button>
        <div className="aspect-video rounded-2xl overflow-hidden shadow-2xl bg-ocean-950">
          {fonte && fonte.tipo === "arquivo" && (
            <video src={fonte.src} controls autoPlay className="w-full h-full bg-black" title={doc.titulo} />
          )}
          {fonte && fonte.tipo === "embed" && (
            <iframe
              src={fonte.src}
              title={doc.titulo}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          )}
          {!fonte && (
            <div className="w-full h-full flex items-center justify-center text-center p-6">
              <p className="text-ocean-200 font-body text-lg">
                O documentário Vozes da Maré será publicado aqui em breve.
              </p>
            </div>
          )}
        </div>
        <p className="text-center text-white/50 text-xs font-body mt-3">
          Clique fora do vídeo para fechar
        </p>
      </div>
    </div>
  );
}

function WaveIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 120 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M0 10 Q15 0 30 10 Q45 20 60 10 Q75 0 90 10 Q105 20 120 10" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
}

export default function Home() {
  const [docAberto, setDocAberto] = useState(false);
  const { midias: docs } = useMidias('documentario');
  const doc = docs.find((m) => m.tipo === 'documentario') || docs.find((m) => m.tipo === 'video') || null;
  const sectionsRef = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100', 'translate-y-0');
            entry.target.classList.remove('opacity-0', 'translate-y-8');
          }
        });
      },
      { threshold: 0.1 }
    );
    sectionsRef.current.forEach((el) => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  const addRef = (el) => {
    if (el && !sectionsRef.current.includes(el)) sectionsRef.current.push(el);
  };

  return (
    <main>
      {/* HERO */}
      <section
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        aria-label="Seção principal"
      >
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="/static/stock_hero-mangue-3690e5-0.jpg"
            alt="Manguezal de Cururupu ao amanhecer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ocean-950/70 via-ocean-950/60 to-ocean-950/90" />
        </div>

        {/* Floating wave decoration */}
        <div className="absolute bottom-0 left-0 right-0 opacity-30">
          <WaveIcon className="w-full text-ocean-400 h-12" />
        </div>

        {/* Hero content */}
        <div className="relative z-10 text-center px-4 sm:px-6 max-w-4xl mx-auto">
          <div
            className="inline-flex items-center gap-2 bg-ocean-800/60 border border-ocean-600/50 rounded-full px-4 py-1.5 mb-8 text-ocean-200 text-sm font-body backdrop-blur-sm"
            style={{ animation: 'fadeDown 0.8s ease both' }}
          >
            <span>🌊</span>
            <span>Cururupu, Maranhão</span>
          </div>

          <h1
            className="font-display font-black text-5xl sm:text-7xl lg:text-8xl text-white tracking-tight mb-6 leading-none"
            style={{ animation: 'fadeDown 0.9s 0.1s ease both' }}
          >
            MARÉTEC
          </h1>

          <p
            className="font-display italic text-xl sm:text-2xl text-sand-300 mb-8"
            style={{ animation: 'fadeDown 0.9s 0.2s ease both' }}
          >
            Tecnologia, cultura e inovação a serviço dos saberes<br className="hidden sm:block" />
            das marisqueiras de Cururupu.
          </p>

          <p
            className="font-body text-base sm:text-lg text-white/80 max-w-2xl mx-auto mb-12 leading-relaxed"
            style={{ animation: 'fadeDown 0.9s 0.3s ease both' }}
          >
            O MARÉTEC é uma plataforma digital criada para valorizar, preservar e divulgar os
            conhecimentos, histórias, técnicas e tradições das marisqueiras de Cururupu, conectando
            saberes construídos ao longo de gerações à tecnologia.
          </p>

          <a
            href="#blocos"
            className="inline-flex items-center gap-3 bg-sand-500 hover:bg-sand-400 text-ocean-950 font-body font-bold px-8 py-4 rounded-full transition-all duration-300 hover:scale-105 shadow-lg shadow-sand-900/40 text-base"
            style={{ animation: 'fadeDown 0.9s 0.4s ease both' }}
            aria-label="Entrar na maré — navegar pelo site"
          >
            <span>🌊</span>
            <span>ENTRAR NA MARÉ</span>
          </a>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/40 text-xs font-body flex flex-col items-center gap-2">
          <span>role para baixo</span>
          <div className="w-0.5 h-8 bg-white/20 animate-pulse" />
        </div>
      </section>

      {/* BLOCOS PRINCIPAIS */}
      <div id="blocos" className="bg-ocean-950">

        {/* BLOCO 1 — Marisqueiras */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div
              ref={addRef}
              className="opacity-0 translate-y-8 transition-all duration-700 text-center mb-16"
            >
              <div className="inline-block text-sand-400 text-sm font-body uppercase tracking-widest mb-3">
                Por trás de cada maré, existe uma história
              </div>
              <h2 className="font-display font-black text-4xl sm:text-5xl text-white mb-4">
                Quem são as<br />Marisqueiras?
              </h2>
              <WaveIcon className="mx-auto text-ocean-500 h-6 w-32 mt-4" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {marisqueiras.map((m, i) => (
                <Link
                  key={m.id}
                  to={`/marisqueiras/${m.id}`}
                  ref={addRef}
                  className="opacity-0 translate-y-8 transition-all duration-700 group"
                  style={{ transitionDelay: `${i * 100}ms` }}
                  aria-label={`Conhecer a história de ${m.nome}`}
                >
                  <article className="bg-ocean-900 border border-ocean-700 rounded-2xl overflow-hidden hover:border-sand-500 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-ocean-900/50">
                    <div className="aspect-square overflow-hidden">
                      <img
                        src={m.foto}
                        alt={`Retrato de ${m.nome}, marisqueira de Cururupu`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        style={m.posicaoFoto ? { objectPosition: m.posicaoFoto } : undefined}
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-display font-bold text-white text-lg">{m.nome}</h3>
                      <p className="text-ocean-400 text-sm font-body">{m.apelido}</p>
                      <p className="text-sand-400 text-xs font-body mt-2 flex items-center gap-1">
                        <span>🐚</span> Marisqueira
                      </p>
                    </div>
                  </article>
                </Link>
              ))}
            </div>

            <div className="text-center">
              <Link
                to="/marisqueiras"
                className="inline-flex items-center gap-2 text-sand-400 hover:text-sand-300 font-body font-medium border-b border-sand-600 hover:border-sand-400 transition-colors pb-1"
              >
                Ver todas as histórias →
              </Link>
            </div>
          </div>
        </section>

        {/* Documentário */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-ocean-900/50">
          <div
            ref={addRef}
            className="opacity-0 translate-y-8 transition-all duration-700 max-w-4xl mx-auto text-center"
          >
            <div className="inline-block text-mangrove-400 text-sm font-body uppercase tracking-widest mb-3">
              Um documentário sobre mulheres, território e memória
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white mb-6">
              Vozes da Maré
            </h2>
            <p className="text-ocean-300 font-body mb-8 text-lg leading-relaxed">
              As histórias que você leu têm voz. Assista ao documentário completo que reúne
              os relatos, as imagens e as emoções das marisqueiras de Cururupu.
            </p>
            <div className="relative bg-ocean-950 border border-ocean-700 rounded-2xl aspect-video overflow-hidden group cursor-pointer" onClick={() => setDocAberto(true)}>
              {/* Thumbnail de fundo */}
              <img
                src="/static/stock_hero-mangue-3690e5-0.jpg"
                alt="Cena do documentário Vozes da Maré"
                className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ocean-950/80 via-ocean-950/20 to-transparent" />
              {/* Conteúdo central */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <button
                  type="button"
                  onClick={() => setDocAberto(true)}
                  aria-label="Assistir ao documentário Vozes da Maré"
                  className="w-20 h-20 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-2xl transition-all duration-300 group-hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50 mb-4"
                >
                  <span className="text-ocean-950 text-3xl ml-1">▶</span>
                </button>
                <p className="text-white font-display font-bold text-2xl drop-shadow-lg">Vozes da Maré</p>
                <p className="text-ocean-200 font-body text-sm mt-1 drop-shadow">Documentário completo — clique para assistir</p>
              </div>
            </div>
          </div>
        </section>

        {/* BLOCO 2 — Você Sabia */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div
              ref={addRef}
              className="opacity-0 translate-y-8 transition-all duration-700 text-center mb-16"
            >
              <div className="inline-block text-sand-400 text-sm font-body uppercase tracking-widest mb-3">
                Conhecimentos que podem estar escondidos em uma simples maré
              </div>
              <h2 className="font-display font-black text-4xl sm:text-5xl text-white mb-4">
                Você Sabia?
              </h2>
              <WaveIcon className="mx-auto text-ocean-500 h-6 w-32 mt-4" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
              {[
                { emoji: '🦀', titulo: 'O caranguejo e seus segredos', resumo: 'As marisqueiras possuem conhecimentos tradicionais sobre diferentes espécies encontradas no território.' },
                { emoji: '🌱', titulo: 'A vida dentro do manguezal', resumo: 'O manguezal possui uma importância fundamental para diferentes espécies e para as comunidades que dependem dele.' },
                { emoji: '🧺', titulo: 'Técnicas transmitidas entre gerações', resumo: 'Muitas técnicas utilizadas pelas marisqueiras são aprendidas através da observação e da transmissão entre gerações.' },
                { emoji: '🗣️', titulo: 'Palavras que o mar conhece', resumo: 'Existem palavras, expressões e formas de interpretar o território que fazem parte do conhecimento cultural das comunidades.' },
              ].map((s, i) => (
                <div
                  key={s.titulo}
                  ref={addRef}
                  className="opacity-0 translate-y-8 transition-all duration-700 bg-ocean-900 border border-ocean-700 rounded-2xl p-6 hover:border-sand-500 transition-colors"
                  style={{ transitionDelay: `${i * 80}ms` }}
                >
                  <div className="text-3xl mb-3">{s.emoji}</div>
                  <div className="text-sand-400 text-xs font-body uppercase tracking-wider mb-2">VOCÊ SABIA?</div>
                  <h3 className="font-display font-bold text-white text-xl mb-3">{s.titulo}</h3>
                  <p className="text-ocean-300 font-body text-sm leading-relaxed mb-4">{s.resumo}</p>
                  <Link
                    to="/saberes"
                    className="inline-flex items-center gap-1 text-sand-400 hover:text-sand-300 text-sm font-body font-medium border border-ocean-600 hover:border-sand-500 px-4 py-2 rounded-full transition-all"
                  >
                    SAIBA MAIS →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BLOCO 3 — Receitas */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-ocean-900/50">
          <div
            ref={addRef}
            className="opacity-0 translate-y-8 transition-all duration-700 max-w-7xl mx-auto text-center"
          >
            <div className="inline-block text-sand-400 text-sm font-body uppercase tracking-widest mb-3">
              Receitas, técnicas e conhecimentos transmitidos entre gerações
            </div>
            <h2 className="font-display font-black text-4xl sm:text-5xl text-white mb-8">
              Saberes que se fazem<br />com as Mãos
            </h2>
            <Link
              to="/receitas"
              className="inline-flex items-center gap-2 bg-sand-500 hover:bg-sand-400 text-ocean-950 font-body font-bold px-8 py-4 rounded-full transition-all duration-300 hover:scale-105"
            >
              🍲 Explorar Receitas & Técnicas
            </Link>
          </div>
        </section>

        {/* BLOCO 4 — Mapa */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div
              ref={addRef}
              className="opacity-0 translate-y-8 transition-all duration-700 text-center mb-12"
            >
              <div className="inline-block text-sand-400 text-sm font-body uppercase tracking-widest mb-3">
                Um território contado por quem vive nele
              </div>
              <h2 className="font-display font-black text-4xl sm:text-5xl text-white mb-4">
                Mapa Vivo
              </h2>
              <p className="text-ocean-300 font-body max-w-xl mx-auto">
                Cada ponto no mapa é uma história. Clique e descubra o significado de cada lugar
                para as marisqueiras de Cururupu.
              </p>
            </div>
            <div className="text-center">
              <Link
                to="/mapa"
                className="inline-flex items-center gap-2 bg-mangrove-600 hover:bg-mangrove-500 text-white font-body font-bold px-8 py-4 rounded-full transition-all duration-300 hover:scale-105"
              >
                🗺️ Explorar o Mapa Vivo
              </Link>
            </div>
          </div>
        </section>
      </div>

      <div className="bg-ocean-950 pb-20">
        <Acervo secao="home" titulo="Imagens e vídeos do projeto" subtitulo="Registros enviados pela equipe do MARÉTEC" />
      </div>
      {docAberto && <DocModal doc={doc} onClose={() => setDocAberto(false)} />}

      <style>{`
        @keyframes fadeDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  );
}
