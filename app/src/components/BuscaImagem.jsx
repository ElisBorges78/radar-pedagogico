import { useEffect, useRef, useState } from "react";
import Search from "icon:search";
import { buscarImagens, baixarImagem } from "../lib/buscaImagem.js";
import { botao, inputCls } from "./ui.jsx";

// Painel "buscar na internet": o professor vê opções, clica numa e ela entra no slide ou na questão.
export default function BuscaImagem({ id, consulta, onEscolher, rotulo = "Buscar imagem na internet" }) {
  const [aberto, setAberto] = useState(false);
  const [termo, setTermo] = useState(consulta || "");
  const [lista, setLista] = useState(null);
  const [estado, setEstado] = useState("");
  const [pegando, setPegando] = useState(-1);
  const vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);

  async function buscar(e, t = termo) {
    e?.preventDefault();
    setEstado("buscando");
    setLista(null);
    try {
      const r = await buscarImagens(t, 12);
      if (!vivo.current) return;
      setLista(r);
      setEstado(r.length ? "" : "vazio");
    } catch {
      if (vivo.current) setEstado("erro");
    }
  }
  function abrir() {
    setAberto(true);
    if (!lista) buscar(null, termo || consulta || "");
  }
  async function escolher(o, i) {
    setPegando(i);
    try {
      const img = await baixarImagem(o, 1000);
      if (!vivo.current) return;
      onEscolher(img);
      setAberto(false);
    } catch {
      if (vivo.current) setEstado("falhou");
    } finally {
      if (vivo.current) setPegando(-1);
    }
  }

  if (!aberto) {
    return <button type="button" className={botao("claro")} onClick={abrir}><Search className="size-5" aria-hidden="true" /> {rotulo}</button>;
  }
  return (
    <div className="mt-2 w-full rounded-xl border border-line bg-white p-3">
      <form onSubmit={buscar} className="flex flex-wrap items-end gap-2">
        <div className="min-w-48 flex-1">
          <label htmlFor={`${id}-termo`} className="mb-1 block text-sm font-semibold">O que procurar</label>
          <input id={`${id}-termo`} className={inputCls} value={termo} onChange={(e) => setTermo(e.target.value)} />
        </div>
        <button type="submit" className={botao("primario")}><Search className="size-5" aria-hidden="true" /> Buscar</button>
        <button type="button" className={botao("claro")} onClick={() => setAberto(false)}>Fechar</button>
      </form>
      <div role="status" aria-live="polite" className="mt-2 text-sm text-muted">
        {estado === "buscando" && "Buscando imagens…"}
        {estado === "vazio" && "Não achei imagens para esse termo. Tente uma palavra mais simples."}
        {estado === "erro" && "Não consegui buscar agora. Confira a conexão e tente de novo, ou envie uma imagem do seu computador."}
        {estado === "falhou" && "Essa imagem não abriu. Escolha outra."}
        {lista?.length > 0 && !estado && "Clique na imagem que quer usar."}
      </div>
      {lista?.length > 0 && (
        <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {lista.map((o, i) => (
            <li key={o.url}>
              <button type="button" onClick={() => escolher(o, i)} disabled={pegando >= 0} className="block min-h-11 w-full rounded-lg border border-line bg-paper p-1 text-left hover:border-signal focus-visible:outline-2">
                <img src={o.url} alt={o.nome} loading="lazy" className="h-24 w-full rounded object-contain" />
                <span className="mt-1 block truncate text-xs text-muted">{pegando === i ? "Colocando…" : o.nome}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-muted"><a href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(termo)}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-signal underline">Ver mais no Google Imagens<span className="sr-only"> (abre em outra aba)</span></a> e enviar a escolhida pelo botão de imagem. Aqui: imagens da Wikipédia e do Wikimedia Commons. O crédito da imagem vai junto no slide ou na prova.</p>
    </div>
  );
}
