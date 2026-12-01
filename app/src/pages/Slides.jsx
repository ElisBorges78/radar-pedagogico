import { useEffect, useRef, useState } from "react";
import { Presentation, Play, Upload, Trash2, Wand2, FileDown, ArrowUp, ArrowDown, Plus, ImagePlus, ImageOff, CircleCheck, TriangleAlert, FileText } from "lucide-react";
import { Card, PageHeader, Campo, botao, inputCls, cx } from "../components/ui.jsx";
import { lerConteudo, secoesDeTexto } from "../lib/leitorConteudo.js";
import { ESTILOS, MIN_SLIDES, MAX_SLIDES, PADRAO_SLIDES, limitarTotal, montarSlides, novoSlide, nomeDoTipo, escolherDoLivro } from "../lib/slides.js";
import { SlideView } from "../components/SlideView.jsx";
import Apresentacao from "../components/Apresentacao.jsx";
import { baixarPptx } from "../lib/slidesExport.js";
import { prepararImagem } from "../lib/provaImagem.js";
import { imagemAutomatica, consultasDoTopico, buscarTextoAssunto } from "../lib/buscaImagem.js";
import BuscaImagem from "../components/BuscaImagem.jsx";
import PesquisaGoogle from "../components/PesquisaGoogle.jsx";

const area = `${inputCls} min-h-24`;

function Passo({ n, titulo, children, id }) {
  return (
    <Card as="section" aria-labelledby={id}>
      <h2 id={id} className="mb-4 flex items-center gap-3 text-xl font-extrabold">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-sm text-white" aria-hidden="true">{n}</span>
        {titulo}
      </h2>
      {children}
    </Card>
  );
}


export default function Slides() {
  const [assunto, setAssunto] = useState("");
  const [disciplina, setDisciplina] = useState("");
  const [professor, setProfessor] = useState("");
  const [turma, setTurma] = useState("");
  const [quantidade, setQuantidade] = useState(String(PADRAO_SLIDES));
  const [apresentando, setApresentando] = useState(null); // número do slide em que começa, ou null
  const botaoApresentar = useRef(null);
  const [estilo, setEstilo] = useState("tecnologia");
  const [topicos, setTopicos] = useState("");
  const [texto, setTexto] = useState("");
  const [fontes, setFontes] = useState([]);
  const [lendo, setLendo] = useState(false);
  const [msgArq, setMsgArq] = useState(null);
  const [slides, setSlides] = useState(null);
  const [avisos, setAvisos] = useState([]);
  const [erro, setErro] = useState("");
  const [montando, setMontando] = useState(false);
  const [agregar, setAgregar] = useState(false);
  const [arquivo, setArquivo] = useState(null);
  const [preparando, setPreparando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const contador = useRef(0);
  const entrada = useRef(null);
  const revisao = useRef(null);

  async function aoEscolher(e) {
    const arqs = Array.from(e.target.files || []);
    e.target.value = "";
    if (!arqs.length) return;
    setLendo(true);
    setMsgArq(null);
    const erros = [];
    const novos = [];
    for (const arq of arqs) {
      try {
        const r = await lerConteudo(arq);
        if (!r.secoes.length) throw new Error(`Não encontrei texto digitável em “${arq.name}”. Se os slides forem figuras inteiras, cole o texto da aula na caixa abaixo.`);
        novos.push({ id: ++contador.current, arquivo: r.arquivo, secoes: r.secoes, livro: !!r.livro, paginas: r.paginas, de: "", ate: "" });
      } catch (err) {
        erros.push(err?.message || `Não foi possível ler “${arq.name}”.`);
      }
    }
    setFontes((f) => [...f, ...novos]);
    setLendo(false);
    setMsgArq(erros.length ? { erro: true, t: erros.join(" ") } : { erro: false, t: `${novos.length} arquivo(s) lido(s). O texto deles será usado nos slides.` });
  }

  async function criar(e) {
    e?.preventDefault();
    if (!assunto.trim()) {
      setErro("Escreva o assunto da aula para criar os slides.");
      document.getElementById("assunto")?.focus();
      return;
    }
    setErro("");
    setQuantidade(String(limitarTotal(quantidade)));
    const consulta = `${assunto} ${topicos}`;
    const avisosLivro = [];
    const secoes = [
      ...fontes.flatMap((f) => {
        if (!f.livro) return f.secoes;
        const esc = escolherDoLivro(f.secoes, consulta, { de: f.de, ate: f.ate, vagas: limitarTotal(quantidade) - 5 });
        if (esc.aviso) avisosLivro.push(esc.aviso);
        else if (esc.secoes.length) avisosLivro.push(`Do livro “${f.arquivo}” usei os trechos das ${esc.paginas}. Confira se é o que você queria; se não for, informe as páginas certas e crie de novo.`);
        return esc.secoes;
      }),
      ...(texto.trim() ? secoesDeTexto(texto).secoes : []),
    ];
    let topicosUsados = topicos;
    const daInternet = [];
    // Sem material do professor, a pesquisa é automática: busco o texto na internet; o conteúdo pronto só entra se a busca não achar nada.
    const temMaterial = secoes.length > 0;
    if (!temMaterial || agregar) {
      setMontando(true);
      try {
        const linhas = topicos.split("\n").map((l) => l.trim()).filter(Boolean);
        if (linhas.length) {
          topicosUsados = "";
          for (const l of linhas) {
            const r = await buscarTextoAssunto(`${l} ${assunto}`, { soIntro: true }).catch(() => null) || await buscarTextoAssunto(l, { soIntro: true }).catch(() => null);
            if (r) { secoes.push({ ...r.secoes[0], linhas: [l.charAt(0).toUpperCase() + l.slice(1), ...r.secoes[0].linhas.slice(1)] }); daInternet.push(r.titulo); }
            else topicosUsados += (topicosUsados ? "\n" : "") + l;
          }
        } else {
          const r = await buscarTextoAssunto(assunto, { maxSecoes: temMaterial ? 6 : 14 }).catch(() => null);
          if (r) { secoes.push(...r.secoes); daInternet.push(r.titulo); }
        }
      } finally {
        setMontando(false);
      }
    }
    const r = montarSlides({ assunto, disciplina, professor, turma, topicos: topicosUsados, secoes, total: limitarTotal(quantidade) });
    if (daInternet.length) r.avisos.unshift(`${temMaterial ? "Além do seu material, acrescentei texto da Wikipédia" : "O texto dos slides veio da Wikipédia"} (${[...new Set(daInternet)].join("; ")}). Leia e ajuste antes de apresentar para a turma.`);
    r.avisos.unshift(...avisosLivro);
    setSlides(r.slides);
    setAvisos(r.avisos);
    colocarImagens(r.slides, assunto);
    setTimeout(() => revisao.current?.focus(), 50);
  }

  // Cada slide de conteúdo já nasce com uma ilustração (do banco ou das figuras do material enviado).
  const geracao = useRef(0);
  async function colocarImagens(lista, tema) {
    geracao.current += 1;
    const minha = geracao.current;
    const usadas = new Set();
    for (const s of lista) {
      if (minha !== geracao.current) return;
      if (s.tipo !== "conteudo") continue;
      try {
        if (!s.arte && !s.fonte) {
          const img = await imagemAutomatica(consultasDoTopico(s.titulo, tema), usadas);
          if (minha !== geracao.current) return;
          if (img) setSlides((ss) => (ss ? ss.map((x) => (x.id === s.id && !x.imagem && !x.semImagem ? { ...x, imagem: img } : x)) : ss));
          continue;
        }
        const origem = s.fonte ? { blob: s.fonte.blob, corte: s.fonte.corte } : { blob: await (await fetch(s.arte)).blob() };
        const img = await prepararImagem(origem.blob, 1000, origem.corte);
        if (minha !== geracao.current) return;
        setSlides((ss) => (ss ? ss.map((x) => (x.id === s.id && !x.imagem && !x.semImagem ? { ...x, imagem: img } : x)) : ss));
      } catch {
        /* sem imagem nesse slide; o professor pode acrescentar uma */
      }
    }
  }
  useEffect(() => () => { geracao.current += 1; }, []);

  const mudar = (id, campo, valor) => setSlides((ss) => ss.map((s) => (s.id === id ? { ...s, [campo]: valor } : s)));
  const mover = (i, d) =>
    setSlides((ss) => {
      const j = i + d;
      if (j < 0 || j >= ss.length) return ss;
      const c = [...ss];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
  const remover = (id) => setSlides((ss) => ss.filter((s) => s.id !== id));
  const inserir = (i) =>
    setSlides((ss) => {
      const c = [...ss];
      c.splice(Math.max(1, Math.min(i, ss.length - 1)), 0, novoSlide("conteudo"));
      return c;
    });
  async function enviarImagem(id, arq) {
    if (!arq) return;
    try {
      const img = await prepararImagem(arq, 1400);
      setSlides((ss) => ss.map((s) => (s.id === id ? { ...s, imagem: img } : s)));
      setErro("");
    } catch {
      setErro("Não foi possível abrir essa imagem. Envie um arquivo JPG ou PNG.");
    }
  }

  // O arquivo fica pronto enquanto o professor revisa; o botão só entrega.
  useEffect(() => {
    if (!slides) return undefined;
    let ativo = true;
    const urls = [];
    setPreparando(true);
    setFalhou(false);
    const t = setTimeout(async () => {
      try {
        const limpos = slides.map((s) => ({ ...s, pontos: (s.pontos || []).map((p) => String(p).trim()).filter(Boolean) }));
        const r = await baixarPptx({ slides: limpos, assunto, estilo, professor, baixar: false });
        urls.push(r.url);
        if (!ativo) { URL.revokeObjectURL(r.url); return; }
        setArquivo(r);
      } catch (err) {
        console.error("Falha ao preparar os slides", err);
        if (ativo) { setArquivo(null); setFalhou(true); }
      } finally {
        if (ativo) setPreparando(false);
      }
    }, 500);
    return () => {
      ativo = false;
      clearTimeout(t);
      setTimeout(() => urls.forEach((u) => URL.revokeObjectURL(u)), 60000);
    };
  }, [slides, assunto, estilo, professor]);

  return (
    <>
      <PageHeader eyebrow="Novidades · reservado à administração" titulo="Criar slides">
        Informe o assunto e quantos slides você quer. Receba a apresentação pronta, revise, baixe em PowerPoint ou apresente para a turma direto daqui.
      </PageHeader>

      <ol className="mb-5 grid gap-2 text-sm font-semibold sm:grid-cols-3" aria-label="Como funciona">
        {["Diga o assunto e quantos slides quer", "Revise: cada slide aparece como será mostrado", "Apresente para a turma ou baixe o PowerPoint"].map((t, i) => (
          <li key={t} className="flex items-center gap-3 rounded-xl border border-line bg-white px-3 py-2.5"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-signal text-sm text-white" aria-hidden="true">{i + 1}</span>{t}</li>
        ))}
      </ol>

      <form onSubmit={criar} className="grid gap-5" noValidate>
        <Passo n="1" titulo="Assunto da aula" id="p-assunto">
          <Campo id="assunto" rotulo="Assunto" dica="Pode ser de qualquer matéria, como Sensores ultrassônicos, Revolução Francesa ou Frações. Se você não enviar material, pesquiso o texto e as imagens na internet e monto os slides sozinho.">
            <input id="assunto" className={inputCls} value={assunto} onChange={(e) => setAssunto(e.target.value)} aria-invalid={!!erro && !assunto.trim()} aria-describedby={erro ? "erro-assunto" : undefined} autoComplete="off" />
          </Campo>
          {erro && <p id="erro-assunto" role="alert" className="mt-2 text-sm font-semibold text-danger">{erro}</p>}
          <PesquisaGoogle termo={assunto} className="mt-4 rounded-xl border border-line bg-paper p-3" />
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Campo id="disciplina" rotulo="Disciplina (opcional)"><input id="disciplina" className={inputCls} value={disciplina} onChange={(e) => setDisciplina(e.target.value)}  /></Campo>
            <Campo id="professor" rotulo="Professor(a) (opcional)"><input id="professor" className={inputCls} value={professor} onChange={(e) => setProfessor(e.target.value)} /></Campo>
            <Campo id="turma" rotulo="Turma (opcional)"><input id="turma" className={inputCls} value={turma} onChange={(e) => setTurma(e.target.value)} placeholder="1ª série A" /></Campo>
          </div>
        </Passo>

        <Passo n="2" titulo="Quantidade e aparência" id="p-aparencia">
          <Campo id="quantidade" rotulo="Quantos slides você quer?" dica={`Escolha de ${MIN_SLIDES} a ${MAX_SLIDES}. Já contam a capa, a agenda, a atividade, o resumo e o encerramento. Depois você ainda pode inserir ou excluir slides.`}>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={botao("claro", "w-11 px-0 text-lg")} onClick={() => setQuantidade(String(limitarTotal(Number(quantidade) - 1)))} disabled={Number(quantidade) <= MIN_SLIDES}><span aria-hidden="true">−</span><span className="sr-only">Um slide a menos</span></button>
              <input id="quantidade" type="number" inputMode="numeric" min={MIN_SLIDES} max={MAX_SLIDES} step="1" className={cx(inputCls, "w-24 text-center")} value={quantidade} onChange={(e) => setQuantidade(e.target.value)} onBlur={() => setQuantidade(String(limitarTotal(quantidade)))} />
              <button type="button" className={botao("claro", "w-11 px-0 text-lg")} onClick={() => setQuantidade(String(limitarTotal(Number(quantidade) + 1)))} disabled={Number(quantidade) >= MAX_SLIDES}><span aria-hidden="true">+</span><span className="sr-only">Um slide a mais</span></button>
              <span className="text-sm text-muted">slides</span>
            </div>
          </Campo>
          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-semibold">Cores</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {ESTILOS.map((s) => {
                const id = `estilo-${s.id}`;
                return (
                  <label key={s.id} htmlFor={id} className={cx("flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border p-3", estilo === s.id ? "border-signal bg-signal-soft" : "border-line bg-white hover:bg-paper")}>
                    <input id={id} type="radio" name="estilo" value={s.id} checked={estilo === s.id} onChange={() => setEstilo(s.id)} className="size-5 shrink-0 accent-[#0b6e6e]" />
                    <span className="flex shrink-0 overflow-hidden rounded-md border border-line" aria-hidden="true">
                      <span className="block h-8 w-6" style={{ background: `#${s.escuro}` }} />
                      <span className="block h-8 w-3" style={{ background: `#${s.destaque}` }} />
                      <span className="block h-8 w-6" style={{ background: `#${s.claro}` }} />
                    </span>
                    <span className="min-w-0"><strong className="block">{s.nome}</strong><span className="text-sm text-muted">{s.descricao}</span></span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </Passo>

        <Passo n="3" titulo="Seu material (opcional)" id="p-material">
          <p className="mb-3 text-sm text-muted">Se você já tem o conteúdo, os slides são montados com ele. Sem material, pesquiso o assunto na internet e monto tudo sozinho.</p>
          <Campo id="topicos" rotulo="Tópicos que precisam aparecer (um por linha)">
            <textarea id="topicos" className={area} value={topicos} onChange={(e) => setTopicos(e.target.value)} placeholder={"O que é um robô\nSensores\nLógica de programação"} />
          </Campo>
          <Campo id="texto" rotulo="Texto da aula (opcional)" className="mt-4" dica="Cole o texto. Separe os assuntos com uma linha em branco: cada bloco vira um slide.">
            <textarea id="texto" className={cx(area, "min-h-32")} value={texto} onChange={(e) => setTexto(e.target.value)} />
          </Campo>
          <div className="mt-4">
            <input ref={entrada} id="arq-slides" type="file" multiple accept=".pptx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation" className="sr-only" onChange={aoEscolher} />
            <label htmlFor="arq-slides" className={botao("claro", "cursor-pointer focus-within:outline-2")}>
              <Upload className="size-5" aria-hidden="true" /> {lendo ? "Lendo arquivos…" : "Enviar .pptx ou PDF"}
            </label>
            {msgArq && <p role={msgArq.erro ? "alert" : "status"} className={cx("mt-3 flex items-start gap-2 text-sm font-semibold", msgArq.erro ? "text-danger" : "text-ok")}>{msgArq.erro ? <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}<span>{msgArq.t}</span></p>}
            {fontes.length > 0 && (
              <ul className="mt-3 grid gap-2">
                {fontes.map((f) => (
                  <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-3 py-2">
                    <span className="flex min-w-0 items-center gap-2 text-sm font-semibold"><FileText className="size-5 shrink-0 text-signal" aria-hidden="true" /><span className="truncate">{f.arquivo}</span><span className="shrink-0 font-normal text-muted">{f.livro ? `livro, ${f.paginas} páginas` : `${f.secoes.length} trecho(s)`}</span></span>
                    <button type="button" className={botao("claro", "px-3")} onClick={() => setFontes((fs) => fs.filter((x) => x.id !== f.id))}><Trash2 className="size-5" aria-hidden="true" /> Remover<span className="sr-only"> {f.arquivo}</span></button>
                    {f.livro && (
                      <div className="mt-2 basis-full">
                        <p className="mb-2 text-sm text-muted">Este arquivo é um livro. Os slides usam só a parte do assunto. Se souber, informe as páginas; sem isso, procuro o assunto no livro todo.</p>
                        <div className="flex flex-wrap items-end gap-3">
                          <div><label htmlFor={`de-${f.id}`} className="mb-1 block text-sm font-semibold">Da página</label><input id={`de-${f.id}`} type="number" inputMode="numeric" min="1" max={f.paginas} className={cx(inputCls, "w-28")} value={f.de} onChange={(e) => setFontes((fs) => fs.map((x) => (x.id === f.id ? { ...x, de: e.target.value } : x)))} /></div>
                          <div><label htmlFor={`ate-${f.id}`} className="mb-1 block text-sm font-semibold">Até a página</label><input id={`ate-${f.id}`} type="number" inputMode="numeric" min="1" max={f.paginas} className={cx(inputCls, "w-28")} value={f.ate} onChange={(e) => setFontes((fs) => fs.map((x) => (x.id === f.id ? { ...x, ate: e.target.value } : x)))} /></div>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {(fontes.length > 0 || texto.trim() || topicos.trim()) && (
            <label htmlFor="agregar" className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-line bg-paper p-3">
              <input id="agregar" type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#0b6e6e]" checked={agregar} onChange={(e) => setAgregar(e.target.checked)} />
              <span className="text-sm"><strong>Acrescentar uma pesquisa da internet ao meu material</strong><span className="block text-muted">Os slides usam o seu material primeiro; a pesquisa sobre o assunto entra depois, para completar. Desmarcado, uso só o que você enviou.</span></span>
            </label>
          )}
        </Passo>

        <div>
          <button type="submit" disabled={montando} className={botao("sinal", "min-h-12 px-6 text-base")}><Wand2 className="size-5" aria-hidden="true" /> {montando ? "Buscando o conteúdo…" : slides ? "Criar de novo" : "Criar slides"}</button>
          <p role="status" className="mt-2 text-sm text-muted">{montando ? "Pesquisando o assunto na internet e montando os slides…" : ""}</p>
          {slides && <p className="mt-2 text-sm text-muted">Criar de novo substitui os slides abaixo, inclusive o que você editou.</p>}
        </div>
      </form>

      {slides && (
        <section className="mt-8" aria-labelledby="rev-titulo">
          <h2 id="rev-titulo" ref={revisao} tabIndex={-1} className="mb-1 text-2xl font-extrabold">Revise os slides ({slides.length})</h2>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <button ref={botaoApresentar} type="button" className={botao("sinal", "min-h-12 px-5 text-base")} onClick={() => setApresentando(0)}><Play className="size-5" aria-hidden="true" /> Apresentar para a turma</button>
            {arquivo ? (
              <a className={botao("claro", "min-h-12 px-5 text-base")} href={arquivo.url} download={arquivo.nome}><FileDown className="size-5" aria-hidden="true" /> Baixar PowerPoint (.pptx)</a>
            ) : (
              <button type="button" disabled aria-disabled="true" className={botao("claro", "min-h-12 px-5 text-base")}><FileDown className="size-5" aria-hidden="true" /> {preparando ? "Preparando o arquivo…" : "Baixar PowerPoint (.pptx)"}</button>
            )}
          </div>
          <p className="mb-4 text-sm text-muted">Na apresentação, use as setas do teclado, o espaço ou os botões na tela; Esc encerra.</p>
          <p className="mb-4 text-sm text-muted">Edite o título e os pontos de cada slide (um ponto por linha), mude a ordem, exclua o que não quiser ou acrescente uma imagem.</p>
          {avisos.length > 0 && (
            <ul className="mb-4 grid gap-2" role="status">
              {avisos.map((a) => (
                <li key={a} className="flex items-start gap-2 rounded-xl border border-line bg-white p-3 text-sm font-semibold"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden="true" /><span>{a}</span></li>
              ))}
            </ul>
          )}
          <ol className="grid gap-4">
            {slides.map((s, i) => {
              const comImagem = s.tipo === "conteudo";
              const fixo = s.tipo === "capa" || s.tipo === "fim";
              return (
                <li key={s.id}>
                  <Card as="article" aria-label={`Slide ${i + 1}: ${nomeDoTipo[s.tipo] || "Slide"}`}>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-2 font-bold"><Presentation className="size-5 text-signal" aria-hidden="true" /> Slide {i + 1} <span className="rounded-full bg-neutral-soft px-2.5 py-0.5 text-xs font-semibold text-ink">{nomeDoTipo[s.tipo] || "Slide"}</span></p>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className={botao("claro", "px-3")} onClick={() => mover(i, -1)} disabled={i === 0}><ArrowUp className="size-5" aria-hidden="true" /><span className="sr-only">Subir o slide {i + 1}</span></button>
                        <button type="button" className={botao("claro", "px-3")} onClick={() => mover(i, 1)} disabled={i === slides.length - 1}><ArrowDown className="size-5" aria-hidden="true" /><span className="sr-only">Descer o slide {i + 1}</span></button>
                        {!fixo && <button type="button" className={botao("perigo", "px-3")} onClick={() => remover(s.id)}><Trash2 className="size-5" aria-hidden="true" /><span className="sr-only">Excluir o slide {i + 1}</span></button>}
                      </div>
                    </div>
                    <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
                    <div className="lg:sticky lg:top-4 lg:self-start">
                      <div aria-hidden="true" className="overflow-hidden rounded-lg border border-line shadow-xs">
                        <SlideView slide={s} idx={i} total={slides.length} assunto={assunto} estilo={estilo} className="w-full" />
                      </div>
                      <button type="button" className={botao("claro", "mt-2 w-full")} onClick={() => setApresentando(i)}><Play className="size-5" aria-hidden="true" /> Apresentar a partir daqui<span className="sr-only"> (slide {i + 1})</span></button>
                    </div>
                    <div className="grid gap-3">
                      <Campo id={`t-${s.id}`} rotulo={s.tipo === "destaque" ? "Rótulo" : "Título"}>
                        <input id={`t-${s.id}`} className={inputCls} value={s.titulo} onChange={(e) => mudar(s.id, "titulo", e.target.value)} />
                      </Campo>
                      {s.tipo === "capa" ? (
                        <Campo id={`sub-${s.id}`} rotulo="Linha abaixo do título"><input id={`sub-${s.id}`} className={inputCls} value={s.subtitulo || ""} onChange={(e) => mudar(s.id, "subtitulo", e.target.value)} /></Campo>
                      ) : s.tipo === "fim" ? (
                        <Campo id={`sub-${s.id}`} rotulo="Contato ou nome do professor"><input id={`sub-${s.id}`} className={inputCls} value={s.subtitulo || ""} onChange={(e) => mudar(s.id, "subtitulo", e.target.value)} /></Campo>
                      ) : (
                        <Campo id={`p-${s.id}`} rotulo={s.tipo === "atividade" ? "Perguntas (uma por linha)" : s.tipo === "destaque" ? "Frase de destaque" : "Pontos (um por linha)"}>
                          <textarea id={`p-${s.id}`} className={cx(area, "min-h-28")} value={(s.pontos || []).join("\n")} onChange={(e) => mudar(s.id, "pontos", e.target.value.split("\n"))} />
                        </Campo>
                      )}
                      {comImagem && (
                        <div className="flex flex-wrap items-center gap-3">
                          {s.imagem && <img src={s.imagem.dataUrl} alt={`Imagem escolhida para o slide ${i + 1}`} className="h-20 w-auto max-w-40 rounded-lg border border-line object-contain" />}
                          <input id={`img-${s.id}`} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={(e) => { enviarImagem(s.id, e.target.files?.[0]); e.target.value = ""; }} />
                          <label htmlFor={`img-${s.id}`} className={botao("claro", "cursor-pointer focus-within:outline-2")}><ImagePlus className="size-5" aria-hidden="true" /> {s.imagem ? "Enviar outra" : "Enviar imagem"}<span className="sr-only"> para o slide {i + 1}</span></label>
                          {s.imagem && <button type="button" className={botao("claro")} onClick={() => setSlides((ss) => ss.map((x) => (x.id === s.id ? { ...x, imagem: null, semImagem: true } : x)))}><ImageOff className="size-5" aria-hidden="true" /> Tirar imagem<span className="sr-only"> do slide {i + 1}</span></button>}
                          <BuscaImagem id={`busca-${s.id}`} consulta={consultasDoTopico(s.titulo, assunto)[0] || assunto} rotulo={s.imagem ? "Buscar outra na internet" : "Buscar na internet"} onEscolher={(img) => setSlides((ss) => ss.map((x) => (x.id === s.id ? { ...x, imagem: img, semImagem: false } : x)))} />
                        </div>
                      )}
                    </div>
                    </div>
                    {!fixo && i < slides.length - 2 && (
                      <div className="mt-3 border-t border-line pt-3">
                        <button type="button" className={botao("claro", "px-3")} onClick={() => inserir(i + 1)}><Plus className="size-5" aria-hidden="true" /> Inserir um slide depois deste</button>
                      </div>
                    )}
                  </Card>
                </li>
              );
            })}
          </ol>

          <Card className="mt-5">
            <h2 className="mb-1 text-xl font-extrabold">Baixar</h2>
            <p className="mb-3 text-sm text-muted">O arquivo abre no PowerPoint, no Google Apresentações e no Keynote, e todos os textos podem ser editados depois.</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={botao("claro", "min-h-12")} onClick={() => setApresentando(0)}><Play className="size-5" aria-hidden="true" /> Apresentar para a turma</button>
              {arquivo ? (
                <a className={botao("sinal", "min-h-12")} href={arquivo.url} download={arquivo.nome}><FileDown className="size-5" aria-hidden="true" /> Baixar slides (.pptx)</a>
              ) : (
                <button type="button" disabled aria-disabled="true" className={botao("sinal", "min-h-12")}><FileDown className="size-5" aria-hidden="true" /> Baixar slides (.pptx)</button>
              )}
            </div>
            <p className="mt-3 text-sm font-semibold" role="status">
              {preparando ? <span className="text-muted">Preparando o arquivo…</span> : falhou ? <span className="text-danger">Não foi possível preparar o arquivo agora. Confira se nenhum slide está vazio.</span> : arquivo ? <span className="text-ok">Arquivo pronto: {arquivo.nome}</span> : null}
            </p>
          </Card>
        </section>
      )}
      {slides && apresentando !== null && (
        <Apresentacao
          slides={slides.map((x) => ({ ...x, pontos: (x.pontos || []).map((p) => String(p).trim()).filter(Boolean) }))}
          inicio={apresentando}
          assunto={assunto}
          estilo={estilo}
          aoFechar={() => { setApresentando(null); setTimeout(() => botaoApresentar.current?.focus(), 0); }}
        />
      )}
    </>
  );
}
