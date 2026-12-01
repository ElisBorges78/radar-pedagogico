import { botao, cx } from "./ui.jsx";
import { chavesDe } from "../lib/planoSlides.js";

function Opcao({ id, marcado, desativado, aoMudar, forte, children }) {
  return (
    <label htmlFor={id} className={cx("flex min-h-11 items-start gap-3 rounded-lg px-2 py-2", desativado ? "opacity-50" : "cursor-pointer hover:bg-neutral-soft")}>
      <input id={id} type="checkbox" checked={marcado} disabled={desativado} onChange={aoMudar} className="mt-0.5 size-5 shrink-0 accent-[#0b6e6e]" />
      <span className={cx("min-w-0 leading-snug", forte ? "font-bold" : "text-sm")}>{children}</span>
    </label>
  );
}

function Grupo({ titulo, children }) {
  return (
    <div className="mt-3">
      <h4 className="px-2 text-xs font-extrabold uppercase tracking-wide text-muted">{titulo}</h4>
      {children}
    </div>
  );
}

export default function EscolhaTopicos({ docs, desmarcados, setDesmarcados }) {
  const todas = chavesDe(docs);
  const marcadas = todas.filter((k) => !desmarcados.has(k)).length;
  const ligado = (k) => !desmarcados.has(k);
  const alternar = (k) => setDesmarcados((atual) => {
    const novo = new Set(atual);
    if (novo.has(k)) novo.delete(k);
    else novo.add(k);
    return novo;
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <p className="mr-auto text-sm font-semibold" role="status">{marcadas} de {todas.length} tópicos escolhidos para os slides</p>
        <button type="button" onClick={() => setDesmarcados(new Set())} className={botao("claro")}>Marcar tudo</button>
        <button type="button" onClick={() => setDesmarcados(new Set(todas))} className={botao("claro")}>Desmarcar tudo</button>
      </div>

      <fieldset className="mb-4 rounded-xl border border-line p-2">
        <legend className="px-2 text-sm font-extrabold">Partes da apresentação</legend>
        <Opcao id="op-graficos" marcado={ligado("s|graficos")} aoMudar={() => alternar("s|graficos")}>Gráficos</Opcao>
      </fieldset>

      <ul className="space-y-3">
        {docs.map((d) => {
          const docOn = ligado(`d|${d.id}`);
          return (
            <li key={d.id} className="rounded-xl border border-line">
              <details>
                <summary className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 font-bold hover:bg-neutral-soft">
                  <span className="min-w-0 flex-1 truncate">{d.nome}</span>
                  <span className="shrink-0 text-xs font-semibold text-muted">Ver conteúdo</span>
                </summary>
                <div className="border-t border-line px-2 pb-3">
                  <Opcao id={`d-${d.id}`} forte marcado={docOn} aoMudar={() => alternar(`d|${d.id}`)}>Usar este documento nos slides</Opcao>
                  <p className="px-2 text-xs text-muted">{d.palavras} palavras · {d.frases} trechos lidos</p>

                  {d.temas?.length > 0 && (
                    <Grupo titulo="Assuntos e trechos">
                      {d.temas.map((t) => {
                        const tOn = docOn && ligado(`t|${d.id}|${t.id}`);
                        return (
                          <div key={t.id} className="mb-1">
                            <Opcao id={`t-${d.id}-${t.id}`} forte desativado={!docOn} marcado={tOn} aoMudar={() => alternar(`t|${d.id}|${t.id}`)}>{t.titulo} <span className="text-xs font-semibold text-muted">({t.total} trecho{t.total === 1 ? "" : "s"})</span></Opcao>
                            <div className="ml-6 border-l border-line pl-1">
                              {t.frases.map((f, i) => (
                                <Opcao key={i} id={`f-${d.id}-${t.id}-${i}`} desativado={!tOn} marcado={tOn && ligado(`f|${d.id}|${t.id}|${i}`)} aoMudar={() => alternar(`f|${d.id}|${t.id}|${i}`)}>{f}</Opcao>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </Grupo>
                  )}

                  {d.resumo?.length > 0 && (
                    <Grupo titulo="Resumo do documento">
                      {d.resumo.map((f, i) => (
                        <Opcao key={i} id={`r-${d.id}-${i}`} desativado={!docOn} marcado={docOn && ligado(`r|${d.id}|${i}`)} aoMudar={() => alternar(`r|${d.id}|${i}`)}>{f}</Opcao>
                      ))}
                    </Grupo>
                  )}

                  {d.acoes?.length > 0 && (
                    <Grupo titulo="Ações e combinados">
                      {d.acoes.map((f, i) => (
                        <Opcao key={i} id={`a-${d.id}-${i}`} desativado={!docOn} marcado={docOn && ligado(`a|${d.id}|${i}`)} aoMudar={() => alternar(`a|${d.id}|${i}`)}>{f}</Opcao>
                      ))}
                    </Grupo>
                  )}

                  {!d.temas?.length && !d.resumo?.length && !d.acoes?.length && <p className="px-2 pt-3 text-sm text-muted">Não encontrei tópicos neste documento.</p>}
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
