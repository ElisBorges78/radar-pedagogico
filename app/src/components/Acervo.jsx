import { useMidias, urlArquivo, fonteVideo } from '../lib/midias.js';

function Player({ midia }) {
  const fonte = fonteVideo(midia);
  if (!fonte) return null;
  if (fonte.tipo === 'arquivo') {
    return <video src={fonte.src} controls preload="metadata" className="w-full h-full bg-black" title={midia.titulo} />;
  }
  return (
    <iframe
      src={fonte.src}
      title={midia.titulo}
      className="w-full h-full"
      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowFullScreen
    />
  );
}

const FIXOS = {
  home: [{ id: 'fixo-tania', tipo: 'imagem', titulo: 'Dona Tânia', src: '/static/tania-artesa.jpg', pos: '55% 30%' }],
  marisqueiras: [{ id: 'fixo-tania', tipo: 'imagem', titulo: 'Dona Tânia', src: '/static/tania-artesa.jpg', pos: '55% 30%' }],
};

// Mostra as imagens e vídeos enviados pelo painel de gestão para uma seção do site.
// Não mostra nada enquanto não houver conteúdo.
export default function Acervo({ secao, titulo = 'Galeria', subtitulo, compacto = false }) {
  const { midias: enviadas } = useMidias(secao);
  const midias = [...(FIXOS[secao] || []), ...enviadas];
  if (midias.length === 0) return null;

  return (
    <section className={compacto ? 'mt-6' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20'} aria-labelledby={`acervo-${secao}`}>
      <div className={compacto ? 'mb-4' : 'text-center mb-10'}>
        <h2 id={`acervo-${secao}`} className={compacto ? 'font-display font-bold text-xl text-white mb-1' : 'font-display font-black text-3xl sm:text-4xl text-white mb-2'}>
          {titulo}
        </h2>
        {subtitulo && <p className="text-ocean-300 font-body">{subtitulo}</p>}
      </div>
      <div className={compacto ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'}>
        {midias.map((m) => (
          <figure key={m.id} className="bg-ocean-900 border border-ocean-700 rounded-2xl overflow-hidden">
            {m.tipo === 'imagem' ? (
              <img
                src={m.src || urlArquivo(m) || m.url_externa}
                alt={m.titulo}
                style={m.pos ? { objectPosition: m.pos } : undefined}
                loading="lazy"
                className="w-full aspect-4/3 object-cover"
              />
            ) : (
              <div className="aspect-video">
                <Player midia={m} />
              </div>
            )}
            <figcaption className="p-4">
              <p className="font-display font-bold text-white text-lg">{m.titulo}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
