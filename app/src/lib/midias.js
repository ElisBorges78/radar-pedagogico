import { useEffect, useState } from 'react';
import { pb } from './pb.js';

// Carrega as mídias publicadas no painel de gestão (opcionalmente de uma seção).
export function useMidias(secao) {
  const [midias, setMidias] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const filtro = secao
      ? pb.filter('publicado = true && secao = {:s}', { s: secao })
      : 'publicado = true';

    pb.collection('midias_maretec')
      .getList(1, 100, { filter: filtro, sort: '-created', signal: controller.signal, requestKey: null })
      .then((res) => setMidias(res.items))
      .catch((err) => {
        if (err?.isAbort || err?.name === 'AbortError') return;
        console.error('Não foi possível carregar as mídias', err);
      })
      .finally(() => {
        if (!controller.signal.aborted) setCarregando(false);
      });

    return () => controller.abort();
  }, [secao]);

  return { midias, carregando };
}

export function urlArquivo(midia) {
  return midia.arquivo ? pb.files.getURL(midia, midia.arquivo) : '';
}

// Converte links do YouTube/Vimeo em endereço de player; devolve também se é arquivo de vídeo direto.
export function fonteVideo(midia, autoplay = false) {
  if (midia.arquivo) return { tipo: 'arquivo', src: urlArquivo(midia) };
  const url = (midia.url_externa || '').trim();
  if (!url) return null;

  let u;
  try { u = new URL(url); } catch { return null; }
  const host = u.hostname.replace(/^www\./, '');
  const ap = autoplay ? 1 : 0;

  if (host === 'youtu.be') {
    return { tipo: 'embed', src: `https://www.youtube.com/embed/${u.pathname.slice(1)}?autoplay=${ap}&rel=0` };
  }
  if (host.endsWith('youtube.com')) {
    const id = u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).pop();
    return { tipo: 'embed', src: `https://www.youtube.com/embed/${id}?autoplay=${ap}&rel=0` };
  }
  if (host.endsWith('vimeo.com')) {
    const id = u.pathname.split('/').filter(Boolean).pop();
    return { tipo: 'embed', src: `https://player.vimeo.com/video/${id}?autoplay=${ap}` };
  }
  if (/\.(mp4|webm|ogg|mov)$/i.test(u.pathname)) return { tipo: 'arquivo', src: url };
  return { tipo: 'embed', src: url };
}
