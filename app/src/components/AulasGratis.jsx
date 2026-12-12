import { useState } from "react";
import External from "icon:external-link";
import Play from "icon:circle-play";
import Trash from "icon:trash-2";
import { embedYoutube, linksAulas } from "../lib/plano";

export default function AulasGratis({ disciplina, topico, tkey, aulas = [], banca, aoAdicionar, aoRemover, aoAlternarVisto }) {
  const [titulo, setTitulo] = useState("");
  const [url, setUrl] = useState("");
  const [erro, setErro] = useState("");
  const [tocando, setTocando] = useState(null);
  const links = linksAulas(disciplina, topico, banca);
  const vistas = aulas.filter((a) => a.visto).length;

  const enviar = (e) => {
    e.preventDefault();
    let u = url.trim();
    if (u && !/^https?:\/\//i.test(u)) u = `https://${u}`;
    try {
      const parsed = new URL(u);
      if (!/^https?:$/.test(parsed.protocol)) throw new Error("x");
    } catch {
      return setErro("Cole um link válido, por exemplo https://youtube.com/…");
    }
    aoAdicionar(tkey, { titulo: titulo.trim() || "Aula salva", url: u });
    setTitulo("");
    setUrl("");
    setErro("");
  };

  return (
    <details className="group mt-2 rounded-lg border-2 border-ink bg-paper">
      <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-2 px-3 py-2 font-bold [&::-webkit-details-marker]:hidden">
        <Play className="h-5 w-5 shrink-0" />
        <span>Aulas gratuitas</span>
        {aulas.length > 0 && (
          <span className="chip bg-marker">
            {vistas} de {aulas.length} {aulas.length > 1 ? "assistidas" : "assistida"}
          </span>
        )}
        <span className="ml-auto text-sm font-semibold text-ink-soft group-open:hidden">abrir</span>
        <span className="ml-auto hidden text-sm font-semibold text-ink-soft group-open:inline">fechar</span>
      </summary>
      <div className="border-t-2 border-ink px-3 py-3">
        <p className="mb-2 text-sm text-ink-soft">
          1. Abra uma das buscas, já pronta para este tópico. 2. Escolha a aula, copie o link e cole abaixo: ela passa a tocar aqui mesmo, dentro do seu plano.
        </p>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((l) => (
            <li key={l.nome}>
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full min-h-11 flex-col rounded-lg border-2 border-ink bg-card p-2.5 text-ink no-underline hover:bg-marker"
              >
                <span className="flex items-center gap-1.5 font-bold">
                  {l.nome} <External className="h-4 w-4" />
                  <span className="sr-only">(abre em nova aba)</span>
                </span>
                <span className="mt-0.5 text-sm text-ink-soft">{l.dica}</span>
              </a>
            </li>
          ))}
        </ul>

        {aulas.length > 0 && (
          <ul className="mt-3 grid gap-2">
            {aulas.map((a, i) => {
              const emb = embedYoutube(a.url);
              const aberta = tocando === i;
              return (
                <li key={`${a.url}-${i}`} className={`rounded-lg px-3 py-2 ${a.visto ? "bg-green-soft" : "bg-card border-2 border-line"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 font-bold">
                      <input type="checkbox" className="check" checked={!!a.visto} onChange={() => aoAlternarVisto(tkey, i)} />
                      <span className="min-w-0 truncate">
                        {a.titulo}
                        <span className="sr-only"> (marcar como assistida)</span>
                      </span>
                    </label>
                    {emb && (
                      <button type="button" className="btn btn-sm btn-light" aria-expanded={aberta} onClick={() => setTocando(aberta ? null : i)}>
                        <Play className="h-4 w-4" /> {aberta ? "Fechar vídeo" : "Assistir aqui"}
                      </button>
                    )}
                    <a href={a.url} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-ink underline">
                      Abrir no site
                      <span className="sr-only"> (abre em nova aba)</span>
                    </a>
                    <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-paper" onClick={() => aoRemover(tkey, i)}>
                      <Trash className="h-4 w-4" />
                      <span className="sr-only">Remover aula {a.titulo}</span>
                    </button>
                  </div>
                  {emb && aberta && (
                    <div className="mt-2 aspect-video w-full overflow-hidden rounded-lg border-2 border-ink bg-ink">
                      <iframe
                        src={emb}
                        title={`Vídeo: ${a.titulo}`}
                        className="h-full w-full"
                        loading="lazy"
                        allow="encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <form onSubmit={enviar} className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor={`aula-t-${tkey}`} className="mb-1 block text-sm font-bold">
              Nome da aula
            </label>
            <input id={`aula-t-${tkey}`} className="field min-h-10 py-1.5" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
          </div>
          <div>
            <label htmlFor={`aula-u-${tkey}`} className="mb-1 block text-sm font-bold">
              Link da aula (YouTube ou outro site)
            </label>
            <input
              id={`aula-u-${tkey}`}
              className="field min-h-10 py-1.5"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              aria-invalid={erro ? "true" : undefined}
              aria-describedby={erro ? `aula-e-${tkey}` : undefined}
            />
          </div>
          <button type="submit" className="btn btn-sm btn-light">
            Salvar aula
          </button>
          {erro && (
            <p id={`aula-e-${tkey}`} role="alert" className="text-sm font-bold text-red sm:col-span-3">
              {erro}
            </p>
          )}
        </form>
      </div>
    </details>
  );
}
