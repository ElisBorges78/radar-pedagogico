import { CheckCircle2, SearchX, Search } from "lucide-react";
import { botao, cx } from "./ui.jsx";
import { MAX_TOPICOS, listarTopicos } from "../lib/planoSlides.js";

export default function VerificarTopicos({ texto, setTexto, resultado, off, setOff, aoVerificar, semDocumentos }) {
  const lista = listarTopicos(texto);
  const atual = resultado && resultado.texto === lista.join("\n");
  const alternar = (k) => setOff((a) => {
    const n = new Set(a);
    if (n.has(k)) n.delete(k);
    else n.add(k);
    return n;
  });

  return (
    <div>
      <label htmlFor="pc-lista-topicos" className="mb-1 block text-sm font-bold">Tópicos dos slides (um por linha)</label>
      <p id="pc-lista-dica" className="mb-2 text-sm text-muted">Cada linha vira um slide. Exemplo: “Avaliação”, “Projeto da feira”, “Calendário de novembro”. Até {MAX_TOPICOS} tópicos.</p>
      <textarea
        id="pc-lista-topicos"
        aria-describedby="pc-lista-dica"
        rows={6}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        className="w-full rounded-xl border border-[#9a9380] bg-white p-3 text-base"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={aoVerificar} disabled={!lista.length || semDocumentos} className={botao("claro")}>
          <Search className="size-5" aria-hidden="true" /> Verificar nos documentos
        </button>
        <p className="text-sm text-muted" role="status">
          {!lista.length ? "Sem tópicos, o site escolhe os assuntos sozinho." : `${lista.length} tópico(s) na lista.`}
        </p>
      </div>

      {resultado && !atual && (
        <p className="mt-3 rounded-xl bg-warn-soft p-3 text-sm font-semibold text-warn" role="status">Você mudou a lista depois de verificar. Clique em “Verificar nos documentos” de novo para ver o resultado atualizado.</p>
      )}

      {resultado && (
        <ol className={cx("mt-4 space-y-3", !atual && "opacity-60")}>
          {resultado.itens.map((it, ti) => {
            const achou = it.achados.length > 0;
            const incluido = achou && !off.has(`t|${ti}`);
            return (
              <li key={`${it.topico}-${ti}`} className="rounded-xl border border-line p-3">
                <div className="flex items-start gap-3">
                  {achou ? (
                    <input id={`pc-top-${ti}`} type="checkbox" checked={incluido} onChange={() => alternar(`t|${ti}`)} className="mt-1 size-5 shrink-0 accent-[#0b6e6e]" />
                  ) : (
                    <SearchX className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    {achou ? (
                      <label htmlFor={`pc-top-${ti}`} className="block cursor-pointer font-bold">Slide {ti + 1}: {it.topico}</label>
                    ) : (
                      <p className="font-bold">Slide {ti + 1}: {it.topico}</p>
                    )}
                    <p className={cx("flex items-center gap-1 text-sm font-semibold", achou ? "text-ok" : "text-warn")}>
                      {achou && <CheckCircle2 className="size-4" aria-hidden="true" />}
                      {achou ? `Encontrei ${it.achados.length} trecho(s) nos documentos` : "Não encontrei este tópico nos documentos. Ele não vai para os slides. Tente outra palavra."}
                    </p>
                  </div>
                </div>
                {achou && incluido && (
                  <ul className="mt-2 space-y-1 border-t border-line pt-2">
                    {it.achados.map((a, fi) => {
                      const k = `f|${ti}|${fi}`;
                      return (
                        <li key={k}>
                          <label htmlFor={`pc-trecho-${ti}-${fi}`} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg px-2 py-1 hover:bg-neutral-soft">
                            <input id={`pc-trecho-${ti}-${fi}`} type="checkbox" checked={!off.has(k)} onChange={() => alternar(k)} className="mt-1 size-5 shrink-0 accent-[#0b6e6e]" />
                            <span className="min-w-0 text-sm leading-snug">{a.frase}<span className="mt-0.5 block text-xs text-muted">Do arquivo: {a.doc}</span></span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
