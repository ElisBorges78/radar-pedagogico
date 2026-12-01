import { imagemAutomatica, consultasDoTopico, buscarTextoAssunto } from "../lib/buscaImagem.js";
import BuscaImagem from "../components/BuscaImagem.jsx";
import PesquisaGoogle from "../components/PesquisaGoogle.jsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, ImageOff } from "lucide-react";
import { FileText, FileUp, Upload, Trash2, Shuffle, Download, FileDown, Wand2, CircleCheck, TriangleAlert, ListChecks, PenLine } from "lucide-react";
import { Card, PageHeader, Campo, botao, inputCls, cx } from "../components/ui.jsx";
import { lerConteudo, secoesDeTexto } from "../lib/leitorConteudo.js";
import { TIPOS, LETRAS, FORMATO, tipoInfo, cabecalhoVazio, analisar, montarBanco, montarProva, problemas, valorPorQuestao } from "../lib/provas.js";
import { baixarWord } from "../lib/provaExport.js";
import { prepararImagem, avaliarImagem } from "../lib/provaImagem.js";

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

export default function Provas() {
  const [tipo, setTipo] = useState("av1");
  const [fontes, setFontes] = useState([]); // { id, arquivo, secoes, escolhida:Set }
  const [lendo, setLendo] = useState(false);
  const [msgArq, setMsgArq] = useState(null);
  const [texto, setTexto] = useState("");
  const [cab, setCab] = useState(() => cabecalhoVazio());
  const [banco, setBanco] = useState(null);
  const [questoes, setQuestoes] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [buscandoImg, setBuscandoImg] = useState(false);
  const [termoNet, setTermoNet] = useState("");
  const [buscandoTexto, setBuscandoTexto] = useState(false);
  const [saida, setSaida] = useState(null);
  const entrada = useRef(null);
  const contador = useRef(0);

  const t = tipoInfo(tipo);
  const escolhidas = useMemo(
    () => fontes.flatMap((f) => f.secoes.filter((s) => f.escolhida.has(s.n)).map((s) => ({ ...s, _f: f.id }))),
    [fontes],
  );
  const nTrechos = fontes.reduce((a, f) => a + f.secoes.length, 0);

  function mudarTipo(id) {
    setTipo(id);
    setQuestoes(null);
    setSaida(null);
  }

  async function aoEscolher(e) {
    const arquivos = Array.from(e.target.files || []);
    e.target.value = "";
    if (!arquivos.length) return;
    setLendo(true);
    setMsgArq(null);
    const erros = [];
    const novos = [];
    for (const arq of arquivos) {
      try {
        const r = await lerConteudo(arq);
        if (!r.secoes.length) throw new Error(`Os slides de “${arq.name}” são figuras inteiras, sem texto que eu consiga ler. Envie uma versão com o texto digitável ou cole o assunto na caixa abaixo.`);
        novos.push({ id: ++contador.current, arquivo: r.arquivo, secoes: r.secoes, escolhida: new Set(r.secoes.map((s) => s.n)) });
      } catch (err) {
        erros.push(err?.message || `Não foi possível ler “${arq.name}”.`);
      }
    }
    setFontes((f) => [...f, ...novos]);
    setLendo(false);
    setMsgArq(erros.length ? { erro: true, t: erros.join(" ") } : { erro: false, t: `${novos.length} arquivo(s) lido(s). Marque abaixo os assuntos que entram na prova.` });
  }

  async function buscarNaInternet(e) {
    e?.preventDefault();
    if (termoNet.trim().length < 2) { setMsgArq({ erro: true, t: "Escreva o assunto que quer buscar na internet." }); return; }
    setBuscandoTexto(true);
    setMsgArq(null);
    try {
      const r = await buscarTextoAssunto(termoNet);
      if (r) {
        setFontes((f) => [...f, { id: ++contador.current, arquivo: r.arquivo, secoes: r.secoes, escolhida: new Set(r.secoes.map((s) => s.n)) }]);
        setMsgArq({ erro: false, t: `Encontrei o texto “${r.titulo}” na Wikipédia. Marque abaixo os trechos que entram na prova e confira o conteúdo.` });
      } else {
        setMsgArq({ erro: true, t: "Não achei um texto bom sobre esse assunto. Tente outras palavras, envie um arquivo ou cole o texto." });
      }
    } catch {
      setMsgArq({ erro: true, t: "Não consegui buscar agora. Confira a conexão e tente de novo, ou cole o texto." });
    } finally {
      setBuscandoTexto(false);
    }
  }

  function alternar(fid, n) {
    setFontes((fs) =>
      fs.map((f) => {
        if (f.id !== fid) return f;
        const e = new Set(f.escolhida);
        e.has(n) ? e.delete(n) : e.add(n);
        return { ...f, escolhida: e };
      }),
    );
  }
  const todos = (fid, marcar) => setFontes((fs) => fs.map((f) => (f.id === fid ? { ...f, escolhida: marcar ? new Set(f.secoes.map((s) => s.n)) : new Set() } : f)));
  const remover = (fid) => setFontes((fs) => fs.filter((f) => f.id !== fid));

  async function gerar() {
    setSaida(null);
    const colado = texto.trim() ? secoesDeTexto(texto).secoes.map((s) => ({ ...s, n: s.n })) : [];
    const todas = [...escolhidas, ...colado];
    if (!todas.length) {
      setAviso("Envie um arquivo ou cole o assunto, e marque pelo menos um assunto.");
      return;
    }
    const an = analisar(todas);
    if (!an.assuntos.length || an.termos.length < 5) {
      setAviso("O conteúdo escolhido tem pouco texto para montar questões. Marque mais assuntos ou cole o texto.");
      return;
    }
    const b = montarBanco(an);
    setBanco(b);
    const q = montarProva(tipo, b);
    setQuestoes(q);
    setBuscandoImg(true);
    colocarImagens(q, todas)
      .catch(() => {})
      .finally(() => {
        setBuscandoImg(false);
        setQuestoes((cur) => (cur ? cur.map((x, j) => (!x.imagem && q[j]?.imagem ? { ...x, imagem: q[j].imagem, sug: q[j].sug } : x)) : cur));
      });
    const faltam = t.objetivas - b.obj.slice(0, t.objetivas).length;
    setAviso(faltam > 0 ? `Só consegui sugerir ${t.objetivas - faltam} das ${t.objetivas} questões objetivas com esse conteúdo. Complete as que ficaram em branco, ou marque mais assuntos.` : null);
    setTimeout(() => document.getElementById("revisao")?.focus(), 50);
  }

  // Prova adaptada: cada questão recebe a imagem do slide de onde saiu; sem imagem própria, usa as do conteúdo enviado.
  async function colocarImagens(q, secoes) {
    const notas = new Map();
    const nota = async (o) => {
      if (!notas.has(o)) notas.set(o, await avaliarImagem(o.blob));
      return notas.get(o);
    };
    const boas = async (lista) => {
      const av = await Promise.all(lista.map(async (o) => [o, await nota(o)]));
      return av.filter(([, v]) => v > 0).sort((x, y) => y[1] - x[1]).map(([o]) => o);
    };
    const todasImgs = await boas(secoes.flatMap((x) => x.imagens || []));
    const usadas = new Set();
    const usadasNet = new Set();
    for (const questao of q) {
      const doSlide = await boas(questao.sug || []);
      questao.sug = doSlide;
      const livre = todasImgs.filter((o) => !usadas.has(o));
      const origem = doSlide[0] || livre[0] || null;
      if (!origem) {
        // Sem figura no material enviado: busca na internet uma imagem do assunto da questão.
        const tema = String(questao.assunto || "").trim();
        if (tema) {
          try {
            const img = await imagemAutomatica(consultasDoTopico(tema, ""), usadasNet);
            if (img) { questao.imagem = img; continue; }
          } catch { /* segue sem imagem */ }
        }
        const reserva = todasImgs[0];
        if (!reserva) continue;
        try { questao.imagem = await prepararImagem(reserva.blob, 900, reserva.corte); } catch { /* segue sem imagem */ }
        continue;
      }
      usadas.add(origem);
      try {
        questao.imagem = await prepararImagem(origem.blob, 900, origem.corte);
      } catch {
        /* segue sem imagem */
      }
    }
  }
  async function enviarImagem(i, arquivo) {
    if (!arquivo) return;
    try {
      const img = await prepararImagem(arquivo);
      setQuestoes((qs) => qs.map((x, j) => (j === i ? { ...x, imagem: img } : x)));
      setSaida(null);
    } catch {
      setSaida({ erro: true, t: "Não foi possível abrir essa imagem. Envie um arquivo JPG ou PNG." });
    }
  }
  async function usarDoSlide(i, origem) {
    try {
      const img = await prepararImagem(origem.blob, 900, origem.corte);
      setQuestoes((qs) => qs.map((x, j) => (j === i ? { ...x, imagem: img } : x)));
    } catch {
      /* mantém a atual */
    }
  }
  const tirarImagem = (i) => setQuestoes((qs) => qs.map((x, j) => (j === i ? { ...x, imagem: null } : x)));

  function trocar(i) {
    const q = questoes[i];
    const lista = q.tipo === "obj" ? banco.obj : banco.disc;
    if (!lista.length) return;
    const emUso = new Set(questoes.filter((x) => x.tipo === q.tipo).map((x) => x.banco));
    const livres = lista.map((_, k) => k).filter((k) => !emUso.has(k));
    const k = livres.length ? livres[Math.floor(Math.random() * livres.length)] : (q.banco + 1) % lista.length;
    setQuestoes((qs) => qs.map((x, j) => (j === i ? { ...lista[k], banco: k, imagem: x.imagem } : x)));
    const nova = lista[k]?.sug?.[0];
    if (nova) usarDoSlide(i, nova);
  }
  const mudar = (i, campo, v) => setQuestoes((qs) => qs.map((x, j) => (j === i ? { ...x, [campo]: v } : x)));
  const mudarAlt = (i, k, v) => setQuestoes((qs) => qs.map((x, j) => (j === i ? { ...x, alternativas: x.alternativas.map((a, m) => (m === k ? v : a)) } : x)));

  const lista = questoes ? problemas(questoes) : [];
  const semImagem = questoes ? questoes.filter((q) => !q.imagem).length : 0;
  const valor = questoes ? valorPorQuestao(cab.valor, questoes.length) : "";

  // Os três arquivos ficam prontos antes do clique: assim cada botão é um link de download direto e baixa na hora.
  const [arquivos, setArquivos] = useState(null);
  const [preparando, setPreparando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  useEffect(() => {
    if (!questoes) return undefined;
    let ativo = true;
    const urls = [];
    setPreparando(true);
    setFalhou(false);
    const t = setTimeout(async () => {
      try {
        const base = { tipo, cab, questoes, baixar: false };
        const [comum, adaptada, gabarito] = await Promise.all([
          baixarWord({ ...base }),
          baixarWord({ ...base, adaptada: true }),
          baixarWord({ ...base, gabarito: true }),
        ]);
        urls.push(comum.url, adaptada.url, gabarito.url);
        if (!ativo) { urls.forEach((u) => URL.revokeObjectURL(u)); return; }
        setArquivos({ comum, adaptada, gabarito });
      } catch (err) {
        console.error("Falha ao preparar os arquivos da prova", err);
        if (ativo) { setArquivos(null); setFalhou(true); }
      } finally {
        if (ativo) setPreparando(false);
      }
    }, 500);
    return () => {
      ativo = false;
      clearTimeout(t);
      setTimeout(() => urls.forEach((u) => URL.revokeObjectURL(u)), 60000);
    };
  }, [tipo, cab, questoes]);

  const btnArq = (arq, variante, Icone, rotulo) =>
    arq ? (
      <a className={botao(variante, "min-h-12")} href={arq.url} download={arq.nome}><Icone className="size-5" aria-hidden="true" /> {rotulo}</a>
    ) : (
      <button type="button" disabled aria-disabled="true" className={botao(variante, "min-h-12 opacity-60")}><Icone className="size-5" aria-hidden="true" /> {rotulo}</button>
    );

  const setC = (k) => (e) => setCab((c) => ({ ...c, [k]: e.target.value }));

  return (
    <>
      <PageHeader eyebrow="Provas" titulo="Criar prova">
        Envie a apresentação ou o PDF do assunto, escolha o tipo de prova e receba as questões prontas para revisar, no padrão de formatação único.
      </PageHeader>

      <div className="grid gap-5">
        <Passo n="1" titulo="Tipo de prova" id="p-tipo">
          <fieldset>
            <legend className="sr-only">Tipo de prova</legend>
            <div className="grid gap-2 md:grid-cols-3">
              {TIPOS.map((x) => (
                <label key={x.id} htmlFor={`tipo-${x.id}`} className={cx("flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-3", tipo === x.id ? "border-signal bg-signal-soft" : "border-line bg-white")}>
                  <input id={`tipo-${x.id}`} type="radio" name="tipo" className="mt-1 size-5 shrink-0 accent-[#0b6e6e]" checked={tipo === x.id} onChange={() => mudarTipo(x.id)} />
                  <span><span className="block text-lg font-extrabold">{x.nome}</span><span className="block text-sm text-muted">{x.descricao}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
        </Passo>

        <Passo n="2" titulo="Conteúdo da prova" id="p-conteudo">
          <p className="mb-3 text-sm text-muted">Envie uma ou mais apresentações (.pptx) ou PDFs com o assunto. A leitura acontece no seu aparelho.</p>
          <input ref={entrada} id="arq-conteudo" type="file" multiple accept=".pptx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation" className="sr-only" onChange={aoEscolher} />
          <label htmlFor="arq-conteudo" className={botao("sinal", "cursor-pointer focus-within:outline-2")}>
            <Upload className="size-5" aria-hidden="true" /> {lendo ? "Lendo arquivos…" : "Enviar .pptx ou PDF"}
          </label>
          {msgArq && <p role={msgArq.erro ? "alert" : "status"} className={cx("mt-3 flex items-start gap-2 text-sm font-semibold", msgArq.erro ? "text-danger" : "text-ok")}>{msgArq.erro ? <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}{msgArq.t}</p>}

          <PesquisaGoogle termo={termoNet} className="mt-4 rounded-xl border border-line bg-paper p-3" />
          <form onSubmit={buscarNaInternet} className="mt-4 flex flex-wrap items-end gap-2 rounded-xl border border-line bg-paper p-3">
            <div className="min-w-56 flex-1">
              <label htmlFor="termo-net" className="mb-1 block text-sm font-semibold">Sem material? Busque o assunto na internet</label>
              <input id="termo-net" className={inputCls} value={termoNet} onChange={(e) => setTermoNet(e.target.value)} placeholder="Exemplo: Ciclo da água" autoComplete="off" />
            </div>
            <button type="submit" disabled={buscandoTexto} className={botao("claro")}>{buscandoTexto ? "Buscando…" : "Buscar texto"}</button>
          </form>

          {fontes.map((f) => (
            <fieldset key={f.id} className="mt-4 rounded-xl border border-line p-3">
              <legend className="flex items-center gap-2 px-1 font-bold"><FileText className="size-5 text-signal" aria-hidden="true" />{f.arquivo}</legend>
              <div className="mb-2 flex flex-wrap gap-2">
                <button type="button" className={botao("claro")} onClick={() => todos(f.id, true)}>Marcar todos</button>
                <button type="button" className={botao("claro")} onClick={() => todos(f.id, false)}>Limpar</button>
                <button type="button" className={botao("claro")} onClick={() => remover(f.id)}><Trash2 className="size-5" aria-hidden="true" /> Remover arquivo<span className="sr-only"> {f.arquivo}</span></button>
              </div>
              <ul className="grid max-h-72 gap-1 overflow-auto sm:grid-cols-2">
                {f.secoes.map((s) => {
                  const id = `s-${f.id}-${s.n}`;
                  return (
                    <li key={s.n}>
                      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-paper">
                        <input id={id} type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#0b6e6e]" checked={f.escolhida.has(s.n)} onChange={() => alternar(f.id, s.n)} />
                        <span className="min-w-0 text-sm"><strong>{s.rotulo} {s.n}</strong> <span className="text-muted">{(s.linhas[0] || "").slice(0, 80)}</span></span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          ))}

          <div className="mt-4">
            <Campo id="texto-colado" rotulo="Ou cole o assunto aqui" dica="Separe os assuntos com uma linha em branco.">
              <textarea id="texto-colado" className={area} value={texto} onChange={(e) => setTexto(e.target.value)} />
            </Campo>
          </div>
          {nTrechos > 0 && <p className="mt-3 text-sm text-muted">{escolhidas.length} de {nTrechos} trechos marcados.</p>}
        </Passo>

        <Passo n="3" titulo="Cabeçalho" id="p-cab">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Campo id="c-unid" rotulo="Unidade Plena"><input id="c-unid" className={inputCls} value={cab.unidade} onChange={setC("unidade")} /></Campo>
            <Campo id="c-curso" rotulo="Curso"><input id="c-curso" className={inputCls} value={cab.curso} onChange={setC("curso")} /></Campo>
            <Campo id="c-prof" rotulo="Professor(a)"><input id="c-prof" className={inputCls} value={cab.professor} onChange={setC("professor")} /></Campo>
            <Campo id="c-disc" rotulo="Componente" dica="Aparece no título: AV1 DE …"><input id="c-disc" className={inputCls} value={cab.disciplina} onChange={setC("disciplina")} placeholder="Inteligência Artificial" /></Campo>
            <Campo id="c-per" rotulo="Período"><input id="c-per" className={inputCls} value={cab.periodo} onChange={setC("periodo")} placeholder="4º período" /></Campo>
            <Campo id="c-serie" rotulo="Série"><input id="c-serie" className={inputCls} value={cab.serie} onChange={setC("serie")} placeholder="2ª série" /></Campo>
            <Campo id="c-turma" rotulo="Turma"><input id="c-turma" className={inputCls} value={cab.turma} onChange={setC("turma")} /></Campo>
            <Campo id="c-data" rotulo="Data" dica="Pode deixar em branco para o estudante preencher."><input id="c-data" className={inputCls} value={cab.data} onChange={setC("data")} placeholder="__/__/____" /></Campo>
            <Campo id="c-valor" rotulo="Valor total da prova" dica={valor ? `Cada questão vale ${valor}.` : undefined}><input id="c-valor" inputMode="decimal" className={inputCls} value={cab.valor} onChange={setC("valor")} /></Campo>
            <Campo id="c-instr" rotulo="Instruções ao estudante" dica="Uma instrução por linha." className="sm:col-span-2 lg:col-span-3"><textarea id="c-instr" className={`${area} min-h-48`} value={cab.instrucoes} onChange={setC("instrucoes")} /></Campo>
          </div>
        </Passo>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={gerar} className={botao("sinal", "min-h-12 px-6 text-base")}><Wand2 className="size-5" aria-hidden="true" /> {questoes ? "Gerar novas questões" : `Gerar prova ${t.nome}`}</button>
          {buscandoImg && <p role="status" className="text-sm font-semibold text-muted">Buscando imagens para as questões da prova adaptada…</p>}
          {aviso && <p role="status" className="flex items-start gap-2 text-sm font-semibold text-danger"><TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />{aviso}</p>}
        </div>

        {questoes && (
          <section aria-labelledby="revisao" tabIndex={-1} id="revisao" className="scroll-mt-4 outline-none">
            <Card>
              <h2 className="mb-1 text-xl font-extrabold">Revise a prova {t.nome}</h2>
              <p className="mb-5 text-sm text-muted">As questões são sugeridas a partir do que você enviou. Leia, ajuste o que precisar e marque a alternativa correta de cada objetiva. Use **duas estrelas** para negrito e *uma estrela* para itálico.</p>
              <ol className="grid gap-5">
                {questoes.map((q, i) => (
                  <li key={i} className="rounded-xl border border-line p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 font-extrabold">
                        {q.tipo === "obj" ? <ListChecks className="size-5 text-signal" aria-hidden="true" /> : <PenLine className="size-5 text-signal" aria-hidden="true" />}
                        {FORMATO.rotuloQuestao(i + 1)} {q.tipo === "obj" ? "Objetiva" : "Discursiva"}
                        {valor && <span className="text-sm font-normal text-muted">· vale {valor}</span>}
                      </h3>
                      <button type="button" onClick={() => trocar(i)} className={botao("claro")}><Shuffle className="size-5" aria-hidden="true" /> Trocar questão<span className="sr-only"> {i + 1}</span></button>
                    </div>
                    {q.assunto && <p className="mb-2 text-xs text-muted">Assunto: {q.assunto}</p>}
                    <Campo id={`q${i}-ctx`} rotulo="Texto de contexto" dica="Pequeno texto que situa o estudante antes da pergunta."><textarea id={`q${i}-ctx`} className={area} value={q.contexto || ""} onChange={(e) => mudar(i, "contexto", e.target.value)} /></Campo>
                    <div className="mt-3" />
                    <Campo id={`q${i}-e`} rotulo="Pergunta"><textarea id={`q${i}-e`} className={area} value={q.enunciado} onChange={(e) => mudar(i, "enunciado", e.target.value)} /></Campo>
                    {(
                      <div className="mt-3 rounded-lg border border-line bg-paper p-3">
                        <p className="mb-1 text-sm font-semibold">Imagem da questão <span className="font-normal text-muted">(aparece só na prova adaptada)</span></p>
                        {q.imagem ? <img src={q.imagem.dataUrl} alt={`Imagem escolhida para a questão ${i + 1}`} className="mb-2 max-h-40 max-w-full rounded border border-line bg-white" /> : <p className="mb-2 text-sm text-muted">Sem imagem. Busque na internet ou envie uma para que esta questão fique completa na prova adaptada.</p>}
                        <div className="flex flex-wrap items-center gap-2">
                          <label htmlFor={`q${i}-img`} className={botao("claro", "cursor-pointer")}><ImagePlus className="size-5" aria-hidden="true" /> {q.imagem ? "Trocar imagem" : "Enviar imagem"}<span className="sr-only"> da questão {i + 1}</span></label>
                          <input id={`q${i}-img`} type="file" accept="image/*" className="sr-only" onChange={(e) => { enviarImagem(i, e.target.files?.[0]); e.target.value = ""; }} />
                          {q.imagem && <button type="button" className={botao("claro")} onClick={() => tirarImagem(i)}><ImageOff className="size-5" aria-hidden="true" /> Tirar<span className="sr-only"> imagem da questão {i + 1}</span></button>}
                        </div>
                        <div className="mt-2"><BuscaImagem id={`q${i}-busca`} consulta={q.assunto || ""} rotulo={q.imagem ? "Buscar outra na internet" : "Buscar na internet"} onEscolher={(img) => setQuestoes((qs) => qs.map((x, j) => (j === i ? { ...x, imagem: img } : x)))} /></div>
                        {q.sug?.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Imagens do slide desta questão">
                            {q.sug.map((o, m) => <button key={m} type="button" onClick={() => usarDoSlide(i, o)} className="min-h-11 rounded-lg border border-line bg-white p-1"><img src={o.url} alt={`Usar a imagem do ${o.nome}`} className="h-12 max-w-24 object-contain" /></button>)}
                          </div>
                        )}
                      </div>
                    )}
                    {q.tipo === "obj" ? (
                      <fieldset className="mt-3">
                        <legend className="mb-2 text-sm font-semibold">Alternativas (marque a correta)</legend>
                        <div className="grid gap-2">
                          {q.alternativas.map((a, k) => (
                            <div key={k} className="flex items-center gap-2">
                              <input id={`q${i}-c${k}`} type="radio" name={`q${i}-correta`} className="size-5 shrink-0 accent-[#0b6e6e]" checked={q.correta === k} onChange={() => mudar(i, "correta", k)} />
                              <label htmlFor={`q${i}-c${k}`} className="w-16 shrink-0 text-sm font-bold">{LETRAS[k]}) <span className="font-normal text-muted">{q.correta === k ? "correta" : ""}</span></label>
                              <input id={`q${i}-a${k}`} aria-label={`Texto da alternativa ${LETRAS[k]} da questão ${i + 1}`} className={inputCls} value={a} onChange={(e) => mudarAlt(i, k, e.target.value)} />
                            </div>
                          ))}
                        </div>
                      </fieldset>
                    ) : (
                      <div className="mt-3">
                        <Campo id={`q${i}-r`} rotulo="Resposta esperada (aparece só no gabarito)"><textarea id={`q${i}-r`} className={area} value={q.resposta} onChange={(e) => mudar(i, "resposta", e.target.value)} /></Campo>
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </Card>

            <Card className="mt-5">
              <h2 className="mb-1 text-xl font-extrabold">Baixar</h2>
              {lista.length > 0 && (
                <ul className="mb-4 list-disc pl-5 text-sm font-semibold text-danger" role="status">
                  {lista.slice(0, 6).map((p) => <li key={p}>{p}</li>)}
                  {lista.length > 6 && <li>e mais {lista.length - 6} ajuste(s).</li>}
                </ul>
              )}
              <p className="mb-3 text-sm text-muted">As duas provas usam as mesmas questões, pois a aula é a mesma. A prova adaptada, para estudantes com TDAH e baixa visão, tem o mesmo layout, e só acrescenta uma imagem em cada questão, como no modelo. Cada arquivo é um documento único do Word (.docx), com texto justificado, letra Times New Roman 12 e margens de 1,5 cm em cima e embaixo, como no seu modelo. O gabarito vai em arquivo separado.</p>
              {semImagem > 0 && <p className="mb-3 text-sm font-semibold text-danger" role="status">{semImagem === questoes.length ? "Nenhuma questão tem imagem ainda." : `${semImagem} questão(ões) sem imagem.`} A prova adaptada pede uma imagem em cada uma: envie nos campos acima.</p>}
              <div className="flex flex-wrap gap-3">
                {btnArq(arquivos?.comum, "sinal", FileDown, "Baixar prova comum (.docx)")}
                {btnArq(arquivos?.adaptada, "sinal", FileDown, "Baixar prova adaptada (.docx)")}
                {btnArq(arquivos?.gabarito, "claro", Download, "Baixar gabarito do professor (.docx)")}
              </div>
              {saida?.erro && <p className="mt-3 text-sm font-semibold text-danger" role="alert">{saida.t}</p>}
              <p className="mt-3 text-sm font-semibold" role="status">
                {preparando ? <span className="text-muted">Preparando os arquivos…</span> : falhou ? <span className="text-danger">Não foi possível preparar os arquivos agora. Confira se todas as questões estão preenchidas.</span> : arquivos ? <span className="text-ok">Arquivos prontos: é só clicar para baixar.</span> : null}
              </p>
            </Card>
          </section>
        )}
      </div>
    </>
  );
}
