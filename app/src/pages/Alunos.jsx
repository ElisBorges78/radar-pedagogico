import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import Copy from "icon:copy";
import Shuffle from "icon:shuffle";
import MessageCircle from "icon:message-circle";
import { pb } from "../lib/pb";
import { criarAluno } from "../lib/acesso";
import { PLANOS_ACESSO, renovar, validade } from "../lib/validade";
import { WHATSAPP_TEXTO } from "../lib/contato";
import NaoEncontrada from "./NaoEncontrada";

function StatusValidade({ a }) {
  if (!a.codigo) return null;
  const v = validade(a.expira);
  const plano = a.plano ? `Plano ${a.plano} · ` : "";
  let txt, cls;
  if (v.sem) {
    txt = "Sem data de validade";
    cls = "bg-card";
  } else if (v.vencido) {
    txt = `Venceu em ${v.data}`;
    cls = "bg-red text-paper";
  } else {
    txt = `Vale até ${v.data} (${v.dias} ${v.dias === 1 ? "dia" : "dias"})`;
    cls = v.dias <= 5 ? "bg-marker" : "bg-green-soft";
  }
  return (
    <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold">
      <span className={`rounded-full border-2 border-ink px-2 py-0.5 ${cls}`}>
        {plano}
        {txt}
      </span>
      {a.pediu_renovacao && <span className="rounded-full border-2 border-ink bg-marker px-2 py-0.5">Pediu renovação</span>}
    </p>
  );
}

export default function Alunos({ acesso }) {
  const [params, setParams] = useSearchParams();
  const [lista, setLista] = useState(null);
  const [erro, setErro] = useState("");
  const [nome, setNome] = useState(params.get("nome") || "");
  const [ocupado, setOcupado] = useState(false);
  const [qtd, setQtd] = useState(1);
  const [planoSel, setPlanoSel] = useState(PLANOS_ACESSO[0].nome);
  const [diasExtra, setDiasExtra] = useState({});
  const [aviso, setAviso] = useState("");
  const [novos, setNovos] = useState([]);
  const contatoPedido = params.get("contato") || "";
  const [copiado, setCopiado] = useState("");

  const carregar = useCallback(async () => {
    try {
      const r = await pb.collection("acessos").getFullList({ sort: "-pediu_renovacao,-created", filter: 'role = "aluno"', requestKey: null });
      setLista(r);
      setErro("");
    } catch (e) {
      console.error(e);
      setErro("Não consegui carregar a lista agora. Tente de novo em instantes.");
    }
  }, []);

  useEffect(() => {
    if (acesso.dono) carregar();
  }, [acesso.dono, carregar]);

  if (!acesso.checado) return <p role="status" className="px-4 py-24 text-center text-lg font-bold">Conferindo seu acesso…</p>;
  if (!acesso.dono) return <NaoEncontrada />;

  async function criar(e) {
    e.preventDefault();
    const n = Math.min(20, Math.max(1, parseInt(qtd, 10) || 1));
    setOcupado(true);
    setErro("");
    try {
      const feitos = [];
      for (let i = 0; i < n; i++) {
        const base = nome.trim() || "Interessado";
        const rotulo = n > 1 ? `${base} ${i + 1}` : base;
        feitos.push(await criarAluno(rotulo, PLANOS_ACESSO.find((p) => p.nome === planoSel)));
      }
      setNovos(feitos);
      setNome("");
      setQtd(1);
      const pedido = params.get("pedido");
      if (pedido) {
        pb.collection("pedidos_acesso").update(pedido, { atendido: true }, { requestKey: null }).catch(() => {});
        setParams({}, { replace: true });
      }
      carregar();
    } catch (err) {
      console.error(err);
      setErro("Não consegui criar todos os códigos agora. Confira a lista abaixo e tente de novo em instantes.");
      carregar();
    } finally {
      setOcupado(false);
    }
  }

  const link = new URL("entrar", document.baseURI).href;
  const mensagem = (a) => {
    const nome = a.nome && !/^Interessado/.test(a.nome) ? a.nome : "";
    const v = validade(a.expira);
    const ate = !v.sem ? `\nValidade do acesso: até ${v.data}` : "";
    return `Prezado(a)${nome ? " " + nome : ""},\n\nSeu acesso à plataforma Gabarito foi liberado.\n\nEndereço de entrada: ${link}\nCódigo de acesso: ${a.codigo}${ate}\n\nPara renovação ou esclarecimento de dúvidas, entre em contato pelo WhatsApp ${WHATSAPP_TEXTO}.\n\nAtenciosamente,\nEquipe Gabarito`;
  };
  const digitos = contatoPedido.replace(/\D/g, "");
  const linkWhats = (a) => {
    const num = digitos.length >= 10 && digitos.length <= 13 ? (digitos.startsWith("55") ? digitos : "55" + digitos) : "";
    return `https://wa.me/${num}?text=${encodeURIComponent(mensagem(a))}`;
  };

  async function copiar(texto, marca = texto) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(marca);
      setTimeout(() => setCopiado(""), 2000);
    } catch {
      setErro("Não consegui copiar. Selecione o código e copie manualmente.");
    }
  }

  async function renovarAcesso(a, dias, plano) {
    const d = Math.floor(Number(dias));
    if (!(d >= 1 && d <= 3650)) {
      setErro("Informe de 1 a 3650 dias para renovar.");
      return;
    }
    setErro("");
    try {
      await renovar(a.id, d, plano);
      setAviso(`Acesso de ${a.nome || "aluno"} renovado por ${d} dias.`);
      carregar();
    } catch (err) {
      console.error(err);
      setErro("Não consegui renovar agora. Tente de novo em instantes.");
    }
  }

  async function remover(a) {
    const quem = a.nome || "este acesso";
    if (!window.confirm(`Remover o acesso de ${quem}? O código deixa de funcionar e os planos dessa pessoa continuam guardados só para você.`)) return;
    try {
      await pb.collection("acessos").delete(a.id, { requestKey: null });
      setNovos((l) => l.filter((x) => x.id !== a.id));
      carregar();
    } catch (err) {
      console.error(err);
      setErro("Não consegui remover este acesso.");
    }
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Acessos dos alunos</h1>
      <p className="mt-3 text-lg text-ink-soft">
        Cada interessado recebe um código só dele e vê apenas os próprios planos. Gere o acesso, envie a mensagem pronta e, se precisar, remova o acesso depois.
      </p>

      <form onSubmit={criar} className="card mt-8 p-5 sm:p-6" noValidate>
        <h2 className="text-2xl font-extrabold">Gerar acessos aleatórios</h2>
        <p className="mt-1 text-ink-soft">Cada acesso recebe um código novo, impossível de adivinhar. O nome é opcional e serve só para você se organizar.</p>
        {contatoPedido && <p className="mt-2 font-bold">Para: {contatoPedido}</p>}
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_9rem_8rem_auto] sm:items-end">
          <div>
            <label htmlFor="nome-aluno" className="mb-1 block font-bold">
              Nome <span className="font-normal text-ink-soft">(opcional)</span>
            </label>
            <input id="nome-aluno" className="field" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="off" maxLength={80} />
          </div>
          <div>
            <label htmlFor="plano-aluno" className="mb-1 block font-bold">
              Plano
            </label>
            <select id="plano-aluno" className="field" value={planoSel} onChange={(e) => setPlanoSel(e.target.value)}>
              {PLANOS_ACESSO.map((p) => (
                <option key={p.nome} value={p.nome}>
                  {p.nome} · {p.dias} dias
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="qtd-aluno" className="mb-1 block font-bold">
              Quantidade
            </label>
            <input id="qtd-aluno" type="number" min="1" max="20" inputMode="numeric" className="field" value={qtd} onChange={(e) => setQtd(e.target.value)} />
          </div>
          <button type="submit" className="btn" disabled={ocupado}>
            <Shuffle className="h-5 w-5" aria-hidden="true" />
            {ocupado ? "Gerando…" : "Gerar acesso"}
          </button>
        </div>
        {novos.length > 0 && (
          <div role="status" className="mt-5 grid gap-3 rounded-lg border-2 border-ink bg-marker p-4">
            <p className="font-bold">{novos.length === 1 ? "Acesso criado. Envie para a pessoa:" : `${novos.length} acessos criados. Envie um para cada pessoa:`}</p>
            {novos.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-card p-3">
                <div>
                  <p className="text-sm font-bold">{a.nome}</p>
                  <p className="font-mono text-xl font-extrabold tracking-wider">{a.codigo}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn btn-sm btn-light" onClick={() => copiar(mensagem(a), "m" + a.id)}>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    {copiado === "m" + a.id ? "Copiada" : "Copiar mensagem"}
                  </button>
                  <a href={linkWhats(a)} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-light">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Enviar no WhatsApp
                    <span className="sr-only"> (abre em outra aba)</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </form>

      {erro && (
        <p role="alert" className="mt-4 font-bold text-red">
          {erro}
        </p>
      )}
      {aviso && (
        <p role="status" className="mt-4 rounded-lg border-2 border-ink bg-green-soft p-3 font-bold">
          {aviso}
        </p>
      )}
      <h2 className="mt-10 text-2xl font-extrabold">Acessos criados</h2>
      {lista === null && !erro && <p role="status" className="mt-4 font-bold">Carregando…</p>}
      {lista && lista.length === 0 && <p className="mt-4 text-ink-soft">Nenhum aluno ainda.</p>}
      {lista && (
        <ul className="mt-4 grid gap-3">
          {lista.map((a) => (
            <li key={a.id} className="card grid gap-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-extrabold">{a.nome || "Código compartilhado (antigo)"}</p>
                  {a.codigo ? (
                    <p className="font-mono font-bold tracking-wider">{a.codigo}</p>
                  ) : (
                    <p className="text-sm text-ink-soft">Todos que usam este código veem os mesmos planos. Remova quando passar para códigos individuais.</p>
                  )}
                  <StatusValidade a={a} />
                </div>
                <div className="flex flex-wrap gap-2">
                  {a.codigo && (
                    <button type="button" className="btn btn-sm btn-light" onClick={() => copiar(a.codigo)}>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      {copiado === a.codigo ? "Copiado" : "Copiar código"}
                    </button>
                  )}
                  {a.codigo && (
                    <button type="button" className="btn btn-sm btn-light" onClick={() => copiar(mensagem(a), "m" + a.id)}>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      {copiado === "m" + a.id ? "Copiada" : "Copiar mensagem"}
                    </button>
                  )}
                  <button type="button" className="btn btn-sm btn-light" onClick={() => remover(a)}>
                    Remover acesso
                  </button>
                </div>
              </div>
              {a.codigo && (
                <div className="flex flex-wrap items-end gap-2 border-t-2 border-dashed border-line pt-3">
                  <span className="mr-1 font-bold">Renovar por:</span>
                  {PLANOS_ACESSO.map((p) => (
                    <button key={p.nome} type="button" className="btn btn-sm btn-light" onClick={() => renovarAcesso(a, p.dias, p.nome)}>
                      {p.dias} dias
                    </button>
                  ))}
                  <label className="flex items-center gap-1 text-sm font-bold">
                    <span>Outro:</span>
                    <input
                      type="number"
                      min="1"
                      max="3650"
                      inputMode="numeric"
                      className="field w-24 py-1"
                      value={diasExtra[a.id] || ""}
                      onChange={(e) => setDiasExtra((o) => ({ ...o, [a.id]: e.target.value }))}
                      placeholder="dias"
                    />
                  </label>
                  <button type="button" className="btn btn-sm" onClick={() => renovarAcesso(a, diasExtra[a.id], "Personalizado")} disabled={!diasExtra[a.id]}>
                    Renovar
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
