import { useRef, useState } from "react";
import { FileUp, Loader, Presentation, Sparkles, RefreshCw, Trash2, FileText } from "lucide-react";
import ApresentacaoPlano, { PreviaSlidesPlano } from "../components/ApresentacaoPlano.jsx";
import { Card, PageHeader, Campo, botao, inputCls } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { lerConteudo } from "../lib/leitorConteudo.js";
import EscolhaTopicos from "../components/EscolhaTopicos.jsx";
import VerificarTopicos from "../components/VerificarTopicos.jsx";
import { filtrarDocs, listarTopicos, verificarTopicos } from "../lib/planoSlides.js";
import { EXTENSOES_ACEITAS, MAX_DOCUMENTOS, TEMAS_PLANO, analisarDocumento, ehDocumento, frasesDoTexto } from "../lib/documentos.js";

export default function PlanoColetivo() {
  const { criteriosBase, carregando, salvarCriterios } = useRadar();
  const entrada = useRef(null);
  const [lendo, setLendo] = useState(null);
  const [avisos, setAvisos] = useState([]);
  const [removendo, setRemovendo] = useState(null);
  const [guardados, setGuardados] = useState(0);
  const [modo, setModo] = useState(null);
  const [tituloEdit, setTituloEdit] = useState(null);
  const [gerado, setGerado] = useState(null);
  const [desmarcados, setDesmarcados] = useState(() => new Set());
  const [topicosTexto, setTopicosTexto] = useState("");
  const [resultado, setResultado] = useState(null);
  const [offTop, setOffTop] = useState(() => new Set());

  const plano = criteriosBase.planoColetivo || { titulo: "", docs: [] };
  const docs = plano.docs || [];
  const titulo = tituloEdit ?? plano.titulo ?? "";

  async function aoEscolher(files) {
    const todos = [...files];
    const lista = todos.filter((f) => ehDocumento(f.name) || f.type === "application/pdf");
    if (!lista.length) {
      setAvisos([/\.(doc|ppt|xls|xlsx)$/i.test(todos[0]?.name || "") ? "Esse formato antigo não abre aqui. No Word ou PowerPoint, use Salvar como → .docx ou .pptx e envie de novo. Planilhas não são lidas: salve em PDF." : "Escolha arquivos PDF, Word (.docx), PowerPoint (.pptx) ou de texto (.txt)."]);
      return;
    }
    setGuardados(0);
    const avs = [];
    const lidos = [];
    for (let i = 0; i < lista.length; i++) {
      const f = lista[i];
      setLendo({ arquivo: f.name, indice: i + 1, quantos: lista.length });
      try {
        const leitura = await lerConteudo(f);
        for (const sec of leitura.secoes) for (const im of sec.imagens || []) URL.revokeObjectURL(im.url);
        const d = analisarDocumento(f.name, leitura.secoes, [], TEMAS_PLANO);
        d.trechos = frasesDoTexto(leitura.secoes).slice(0, 160);
        if (!d.frases) throw new Error("não encontrei texto para analisar.");
        lidos.push(d);
      } catch (e) {
        avs.push(`${f.name}: não consegui ler este arquivo (${String(e?.message || e).slice(0, 120)}). Se for foto das páginas, envie a versão digital.`);
      }
    }
    if (lidos.length) {
      try {
        await gravar({ titulo, docs: [...docs, ...lidos].slice(-MAX_DOCUMENTOS) });
        setGuardados(lidos.length);
        setTituloEdit(null);
      } catch {
        avs.push("Não foi possível guardar agora. Envie os arquivos de novo em instantes.");
      }
    }
    setLendo(null);
    setAvisos(avs);
    if (entrada.current) entrada.current.value = "";
  }

  async function gravar(proximo) {
    await salvarCriterios({ ...criteriosBase, planoColetivo: { titulo: proximo.titulo ?? plano.titulo ?? "", docs: proximo.docs ?? docs } });
  }

  const remover = async (id) => {
    setRemovendo(id);
    try {
      await gravar({ docs: docs.filter((d) => d.id !== id) });
    } finally {
      setRemovendo(null);
    }
  };

  const guardarTitulo = async () => {
    if (tituloEdit === null || tituloEdit === (plano.titulo || "")) return;
    try {
      await gravar({ titulo: tituloEdit });
      setTituloEdit(null);
    } catch {
      setAvisos(["Não foi possível guardar o título agora."]);
    }
  };

  const listaTop = listarTopicos(topicosTexto);
  const modoTopicos = listaTop.length > 0;
  const verificadoAtual = !!resultado && resultado.texto === listaTop.join("\n");
  const topicosEscolhidos = verificadoAtual
    ? resultado.itens.reduce((acc, it, ti) => {
      if (offTop.has(`t|${ti}`)) return acc;
      const pontos = it.achados.filter((_, fi) => !offTop.has(`f|${ti}|${fi}`)).map((a) => a.frase);
      if (pontos.length) acc.push({ titulo: it.topico, pontos });
      return acc;
    }, [])
    : [];
  const aoVerificar = () => {
    setResultado({ texto: listaTop.join("\n"), itens: verificarTopicos(listaTop.join("\n"), docs) });
    setOffTop(new Set());
  };
  const assinatura = modoTopicos ? `top|${JSON.stringify(topicosEscolhidos)}` : `${docs.map((d) => d.id).join(",")}|${[...desmarcados].sort().join(",")}`;
  const semDocumento = docs.length > 0 && docs.every((d) => desmarcados.has(`d|${d.id}`));
  const bloqueado = modoTopicos ? !topicosEscolhidos.length : semDocumento;
  const gerarSlides = () => {
    if (bloqueado) return;
    setGerado({
      ...plano,
      docs: filtrarDocs(docs, desmarcados),
      topicos: modoTopicos ? topicosEscolhidos : undefined,
      opcoes: { graficos: !desmarcados.has("s|graficos") },
      versao: assinatura,
    });
    window.setTimeout(() => document.getElementById("pc-slides")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };
  const desatualizado = gerado && gerado.versao !== assinatura;

  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando…</p>;

  return (
    <>
      <PageHeader
        eyebrow="Acompanhar"
        titulo="PLA coletivo"
        acoes={docs.length ? (
          <button type="button" onClick={gerarSlides} disabled={bloqueado} className={botao("sinal")}><Sparkles className="size-5" aria-hidden="true" /> {gerado ? "Gerar slides de novo" : "Gerar slides"}</button>
        ) : null}
      >
        Envie os documentos do PLA coletivo (PDF, Word, PowerPoint ou texto). Assim que chegam, o site lê tudo, reúne o que mais aparece e monta os slides quando você clicar em “Gerar slides”, só com o que você enviar aqui, com gráficos e perguntas para conversar com os professores, no formato de slides de aula, que você também baixa em PowerPoint.
      </PageHeader>

      <div className="space-y-6">
        <Card as="section" aria-labelledby="pc-enviar">
          <h2 id="pc-enviar" className="mb-3 text-xl font-extrabold">Enviar documentos</h2>
          <label htmlFor="pc-arquivos" className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#9a9380] bg-paper p-6 text-center hover:bg-neutral-soft">
            <FileUp className="size-8 text-signal" aria-hidden="true" />
            <span className="text-lg font-bold">Escolher arquivos</span>
            <span className="text-sm text-muted">PDF, Word (.docx), PowerPoint (.pptx) ou texto (.txt). Pode enviar vários de uma vez.</span>
          </label>
          <input id="pc-arquivos" ref={entrada} type="file" multiple accept={EXTENSOES_ACEITAS} className="sr-only" onChange={(e) => aoEscolher(e.target.files)} />
          {lendo && (
            <p className="mt-3 flex items-center gap-2 text-sm font-semibold" role="status"><Loader className="size-5 animate-spin" aria-hidden="true" /> Lendo {lendo.arquivo} ({lendo.indice} de {lendo.quantos})…</p>
          )}
          {avisos.length > 0 && (
            <ul className="mt-3 space-y-2" role="alert">
              {avisos.map((a) => <li key={a} className="rounded-xl bg-warn-soft p-3 text-sm font-medium text-warn">{a}</li>)}
            </ul>
          )}
          {guardados > 0 && <p className="mt-3 rounded-xl bg-ok-soft p-3 text-sm font-semibold text-ok" role="status">{guardados} documento(s) lido(s). Agora é só clicar em “Gerar slides”.</p>}
        </Card>

        <Card as="section" aria-labelledby="pc-guardados">
          <h2 id="pc-guardados" className="mb-1 text-xl font-extrabold">Documentos do PLA coletivo</h2>
          <p className="mb-4 text-sm text-muted">Guardamos só o resumo de cada arquivo, não o arquivo. Na próxima seção você escolhe o que entra nos slides.</p>
          <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <Campo id="pc-titulo" rotulo="Título da apresentação" dica="Ex.: PLA coletivo — 2º bimestre">
              <input id="pc-titulo" className={inputCls} value={titulo} onChange={(e) => setTituloEdit(e.target.value)} placeholder="PLA coletivo" />
            </Campo>
            <button type="button" onClick={guardarTitulo} disabled={tituloEdit === null || tituloEdit === (plano.titulo || "")} className={botao("claro")}>Salvar título</button>
          </div>
          {docs.length ? (
            <ul className="divide-y divide-line">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold"><FileText className="size-5 shrink-0 text-signal" aria-hidden="true" /> <span className="truncate">{d.nome}</span></p>
                    <p className="text-sm text-muted">{d.temas.slice(0, 3).map((t) => t.titulo).join(" · ") || "Sem assuntos reconhecidos"}</p>
                  </div>
                  <button type="button" disabled={removendo === d.id} onClick={() => remover(d.id)} className="grid size-11 shrink-0 place-items-center rounded-xl border border-line hover:bg-neutral-soft" aria-label={`Remover ${d.nome}`}><Trash2 className="size-5" aria-hidden="true" /></button>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">Nenhum documento enviado ainda.</p>}
        </Card>
        {docs.length > 0 && (
          <Card as="section" aria-labelledby="pc-lista">
            <h2 id="pc-lista" className="mb-1 text-xl font-extrabold">Tópicos de cada slide</h2>
            <p className="mb-4 text-sm text-muted">Escreva os tópicos que você quer. O site procura cada um nos documentos que você enviou e mostra o que achou. Os slides só são gerados depois que você olhar e confirmar aqui.</p>
            <VerificarTopicos texto={topicosTexto} setTexto={setTopicosTexto} resultado={resultado} off={offTop} setOff={setOffTop} aoVerificar={aoVerificar} semDocumentos={!docs.length} />
          </Card>
        )}
        {docs.length > 0 && !modoTopicos && (
          <Card as="section" aria-labelledby="pc-topicos">
            <h2 id="pc-topicos" className="mb-1 text-xl font-extrabold">Ou deixe o site escolher os assuntos sozinho</h2>
            <p className="mb-4 text-sm text-muted">Abra cada documento para ver o que o site leu e desmarque o que não quer apresentar. Depois clique em “Gerar slides”.</p>
            <EscolhaTopicos docs={docs} desmarcados={desmarcados} setDesmarcados={setDesmarcados} />
            {semDocumento && <p className="mt-3 rounded-xl bg-warn-soft p-3 text-sm font-semibold text-warn" role="alert">Todos os documentos estão desmarcados. Marque pelo menos um para gerar os slides.</p>}
            <div className="mt-4">
              <button type="button" onClick={gerarSlides} disabled={bloqueado} className={botao("sinal")}><Sparkles className="size-5" aria-hidden="true" /> {gerado ? "Gerar slides de novo" : "Gerar slides"}</button>
            </div>
          </Card>
        )}

        <Card as="section" aria-labelledby="pc-slides">
          <h2 id="pc-slides" className="mb-1 text-xl font-extrabold">Slides para apresentar aos professores</h2>
          {!docs.length ? (
            <>
              <p className="text-sm text-muted">Envie pelo menos um documento acima para poder gerar os slides.</p>
            </>
          ) : !gerado ? (
            <>
              <p className="mb-4 text-sm text-muted">Você já enviou {docs.length} documento(s). Quando estiver tudo escolhido, use o botão “Gerar slides” acima. Os slides aparecem aqui e usam só os documentos enviados nesta página.</p>
              {modoTopicos && !topicosEscolhidos.length && <p className="mb-3 rounded-xl bg-warn-soft p-3 text-sm font-semibold text-warn" role="status">{verificadoAtual ? "Nenhum tópico encontrado ficou marcado. Marque pelo menos um acima." : "Clique em “Verificar nos documentos”, olhe o que o site achou e marque o que vai para os slides. Depois o botão libera."}</p>}
            </>
          ) : (
            <>
              {desatualizado ? (
                <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-warn-soft p-3" role="status">
                  <p className="text-sm font-semibold text-warn">A lista de documentos ou os tópicos escolhidos mudaram depois que os slides foram gerados.</p>
                  <button type="button" onClick={gerarSlides} className={botao("claro")}><RefreshCw className="size-4" aria-hidden="true" /> Atualizar slides</button>
                </div>
              ) : <p className="mb-4 text-sm text-muted">Slides prontos com os tópicos que você escolheu. Se mandar mais arquivos, clique em gerar de novo.</p>}
              <PreviaSlidesPlano plano={gerado} aoApresentar={(inicio, estilo) => setModo({ inicio, estilo })} />
            </>
          )}
        </Card>

      </div>
      {modo && gerado && <ApresentacaoPlano plano={gerado} modo={modo} aoFechar={() => setModo(null)} />}
    </>
  );
}
