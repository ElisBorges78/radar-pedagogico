import { useState, useEffect } from "react";
import { pb } from "../lib/pb.js";
import XIcon from "icon:x";

const SECOES = [
  { valor: "", label: "Todas as seções" },
  { valor: "home", label: "Início" },
  { valor: "mapa", label: "Mapa Interativo" },
  { valor: "saberes", label: "Saberes Locais" },
  { valor: "desafios", label: "Desafios Semanais" },
  { valor: "personagens", label: "Personagens" },
  { valor: "sobre", label: "Sobre o Projeto" },
];

function isYouTube(url) {
  return url && (url.includes("youtube.com") || url.includes("youtu.be"));
}

function getYouTubeId(url) {
  const m = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function isVimeo(url) {
  return url && url.includes("vimeo.com");
}

function getVimeoId(url) {
  const m = url.match(/vimeo\.com\/(\d+)/);
  return m ? m[1] : null;
}

function VideoEmbed({ url }) {
  if (isYouTube(url)) {
    const id = getYouTubeId(url);
    if (!id) return <p className="text-gray-500 text-sm p-4">Link de vídeo inválido.</p>;
    return (
      <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
        <iframe
          className="absolute inset-0 w-full h-full rounded-b-xl"
          src={`https://www.youtube.com/embed/${id}`}
          title="Vídeo do YouTube"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }
  if (isVimeo(url)) {
    const id = getVimeoId(url);
    if (!id) return <p className="text-gray-500 text-sm p-4">Link de vídeo inválido.</p>;
    return (
      <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
        <iframe
          className="absolute inset-0 w-full h-full rounded-b-xl"
          src={`https://player.vimeo.com/video/${id}`}
          title="Vídeo do Vimeo"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }
  // Direct video file
  return (
    <video
      controls
      className="w-full rounded-b-xl max-h-72 object-cover"
      src={url}
    >
      Seu navegador não suporta vídeos.
    </video>
  );
}

function MediaCard({ item }) {
  const [lightbox, setLightbox] = useState(false);
  const imageUrl = item.imagem
    ? pb.files.getURL(item, item.imagem)
    : null;

  return (
    <>
      <article className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col">
        {/* Thumbnail / video */}
        {item.tipo === "imagem" && imageUrl ? (
          <button
            onClick={() => setLightbox(true)}
            className="block w-full overflow-hidden"
            aria-label={`Ampliar: ${item.titulo}`}
          >
            <img
              src={imageUrl}
              alt={item.titulo}
              className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300"
            />
          </button>
        ) : item.tipo === "video" && item.url_video ? (
          <VideoEmbed url={item.url_video} />
        ) : (
          <div className="h-48 bg-gray-100 flex items-center justify-center">
            <span className="text-gray-300 text-5xl">
              {item.tipo === "video" ? "🎬" : "🖼️"}
            </span>
          </div>
        )}

        {/* Info */}
        <div className="p-4 flex flex-col gap-1 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              item.tipo === "video"
                ? "bg-[#c44c2a] text-white"
                : "bg-[#1a3a2a] text-white"
            }`}>
              {item.tipo === "video" ? "🎬 Vídeo" : "🖼️ Imagem"}
            </span>
            {item.secao && (
              <span className="text-xs text-gray-500 capitalize">{item.secao}</span>
            )}
          </div>
          <h3 className="font-display font-bold text-[#1a3a2a] text-sm leading-snug">{item.titulo}</h3>
          {item.descricao && (
            <p className="text-gray-600 text-xs leading-relaxed line-clamp-2">{item.descricao}</p>
          )}
          {item.municipio && (
            <p className="text-xs text-gray-400 mt-auto">📍 {item.municipio}</p>
          )}
        </div>
      </article>

      {/* Lightbox */}
      {lightbox && imageUrl && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setLightbox(false)}
        >
          <button
            onClick={() => setLightbox(false)}
            className="absolute top-4 right-4 text-white bg-white/20 hover:bg-white/30 rounded-full p-2 transition-colors"
            aria-label="Fechar"
          >
            <XIcon className="w-6 h-6" />
          </button>
          <img
            src={imageUrl}
            alt={item.titulo}
            className="max-w-full max-h-[90vh] rounded-xl shadow-2xl object-contain"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}

export default function Galeria() {
  const [midias, setMidias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroSecao, setFiltroSecao] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let filter = "aprovado = true";
    if (filtroTipo) filter += ` && tipo = "${filtroTipo}"`;
    if (filtroSecao) filter += ` && secao = "${filtroSecao}"`;

    pb.collection("midias_projeto")
      .getList(1, 60, { sort: "-created", filter, signal: controller.signal })
      .then(r => { setMidias(r.items); setLoading(false); })
      .catch(err => { if (!err?.isAbort) setLoading(false); });

    return () => controller.abort();
  }, [filtroTipo, filtroSecao]);

  return (
    <main>
      {/* Hero banner */}
      <div className="relative h-52 md:h-64 overflow-hidden">
        <img
          src="/static/tambor-crioula-grupo.jpg"
          alt="Mulheres tocando Tambor de Crioula — galeria cultural do Mapa das Vozes"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d2015]/85 via-[#0d2015]/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 px-6 py-5">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white drop-shadow">Galeria de Mídia</h1>
          <p className="text-green-100 text-sm md:text-base mt-1 max-w-xl">
            Imagens e vídeos que capturam a riqueza cultural do Maranhão — publicados pela equipe do projeto.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Filtros */}
        <div className="flex flex-wrap gap-2 mb-6">
          <select value={filtroTipo} onChange={e => setFiltroTipo(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#1a3a2a] bg-white focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30">
            <option value="">Todos os tipos</option>
            <option value="imagem">🖼️ Imagens</option>
            <option value="video">🎬 Vídeos</option>
          </select>
          <select value={filtroSecao} onChange={e => setFiltroSecao(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#1a3a2a] bg-white focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30">
            {SECOES.map(s => <option key={s.valor} value={s.valor}>{s.label}</option>)}
          </select>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="text-center py-20 text-gray-400">Carregando galeria...</div>
        ) : midias.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📸</div>
            <h2 className="font-display font-bold text-[#1a3a2a] text-xl mb-2">A galeria está sendo preparada!</h2>
            <p className="text-gray-600 text-sm max-w-md mx-auto">
              Em breve a equipe do Mapa das Vozes publicará imagens e vídeos que capturam a riqueza cultural do Maranhão.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {midias.map(m => <MediaCard key={m.id} item={m} />)}
          </div>
        )}
      </div>
    </main>
  );
}
