import { useRef, useState } from "react";
import { Link } from "react-router";
import { FileUp, FileText, CircleCheck, TriangleAlert, Loader, X, ArrowRight } from "lucide-react";
import { Badge, Barra, Card, PageHeader, botao, cx, inputCls } from "./ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { lerPdf, prepararBloco, valoresDoBloco } from "../lib/pdfParse.js";
import { lerConteudo } from "../lib/leitorConteudo.js";
import { EXTENSOES_ACEITAS, MAX_DOCUMENTOS, analisarDocumento, ehDocumento } from "../lib/documentos.js";
import { CartaoDocumento } from "./DocumentosConselho.jsx";
import { CODIGOS, COMPONENTES, PALETA_EXTRA, chaveNome, componentesDaTurma, rotuloPeriodo, PERIODO_FINAL } from "../lib/domain.js";

let contador = 0;

// Decide a qual componente um nome digitado pertence: um dos originais, um extra já cadastrado ou um novo.
function acharComponente(nome, turma, extras) {
  const n = chaveNome(nome);
  if (!n) return null;
  if (/ROBOTICA/.test(n) && componentesDaTurma(turma).includes("robotica")) return { key: "robotica" };
  if ((/INTELIGENCIA ARTIFICIAL/.test(n) || /^(I ?A)$/.test(n)) && componentesDaTurma(turma).includes("ia")) return { key: "ia" };
  const ex = (extras || []).find((e) => chaveNome(e.nome) === n);
  return ex ? { key: ex.key, extra: ex } : null;
}

function novoComponente(nome, extras) {
  const limpo = nome.trim().replace(/\s+/g, " ");
  const base = "x-" + (chaveNome(limpo).toLowerCase().replace(/\s+/g, "-") || "componente");
  let key = base;
  let i = 2;
  while ((extras || []).some((e) => e.key === key)) key = `${base}-${i++}`;
  const palavras = limpo.split(" ");
  return { key, nome: limpo, curto: limpo.length <= 16 ? limpo : palavras[0], cor: PALETA_EXTRA[(extras || []).length % PALETA_EXTRA.length], turmas: [] };
}

export default function Importador({ outros = false, compacto = false }) {
  const { importarBlocos, alunos, criterios, criteriosBase, salvarCriterios } = useRadar();
  const extrasCadastrados = criteriosBase.extras || [];
  const entrada = useRef(null);
  const [arrastando, setArrastando] = useState(false);
  const [lendo, setLendo] = useState(null); // {arquivo, pagina, total, indice, quantos}
  const [blocos, setBlocos] = useState([]);
  const [avisos, setAvisos] = useState([]);
  const [gravando, setGravando] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [docs, setDocs] = useState([]); // documentos lidos, ainda não guardados
  const [docsGuardados, setDocsGuardados] = useState(0);
  const [guardandoDocs, setGuardandoDocs] = useState(false);

  const jaImportados = () => {
    const m = {};
    for (const a of alunos) {
      for (const comp of Object.keys(a.dados || {})) {
        for (const tipo of ["notas", "freq", "faltas"]) {
          const t = tipo === "notas" ? "notas" : "frequencia";
          const k = `${a.turma}|${comp}|${t}`;
          m[k] = [...new Set([...(m[k] || []), ...Object.keys(a.dados[comp][tipo] || {}).map(Number)])];
        }
      }
    }
    return m;
  };

  async function aoEscolher(files) {
    const todos = [...files];
    const lista = todos.filter((f) => ehDocumento(f.name) || f.type === "application/pdf");
    if (!lista.length) {
      setAvisos([/\.(doc|ppt|xls|xlsx)$/i.test(todos[0]?.name || "") ? "Esse formato antigo não abre aqui. No Word ou PowerPoint, use Salvar como → .docx ou .pptx e envie de novo. Planilhas não são lidas: salve o diário em PDF." : "Escolha arquivos PDF, Word (.docx), PowerPoint (.pptx) ou de texto (.txt)."]);
      return;
    }
    setResultado(null);
    setDocsGuardados(0);
    const novosAvisos = [];
    const novos = [];
    const novosDocs = [];
    const lerComoDocumento = async (f) => {
      const leitura = await lerConteudo(f);
      for (const sec of leitura.secoes) for (const im of sec.imagens || []) URL.revokeObjectURL(im.url);
      const d = analisarDocumento(f.name, leitura.secoes, alunos);
      if (!d.frases) throw new Error("não encontrei texto para analisar.");
      novosDocs.push({ ...d, incluir: true });
    };
    const usados = jaImportados();
    for (let i = 0; i < lista.length; i++) {
      const f = lista[i];
      try {
        if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") {
          setLendo({ arquivo: f.name, semPagina: true, pagina: 1, total: 1, indice: i + 1, quantos: lista.length });
          await lerComoDocumento(f);
          continue;
        }
        const leitura = await lerPdf(f, (pagina, total) => setLendo({ arquivo: f.name, pagina, total, indice: i + 1, quantos: lista.length }));
        if (leitura.erro || !leitura.blocos.length) {
          // Não é o diário: tenta ler como documento do conselho (ata, relatório, observações).
          setLendo({ arquivo: f.name, semPagina: true, pagina: 1, total: 1, indice: i + 1, quantos: lista.length });
          try {
            await lerComoDocumento(f);
          } catch (e2) {
            novosAvisos.push(`${f.name}: ${leitura.erro || "não encontrei linhas de alunos com notas ou frequência"}. Como documento de texto também não consegui ler (${String(e2?.message || e2).slice(0, 120)}). Se for foto das páginas, envie a versão digital.`);
          }
        } else
          for (const b of leitura.blocos) {
            let p = prepararBloco(outros ? { ...b, comp: "__outro" } : b, ++contador, f.name, usados);
            if (outros) {
              const nomeComp = b.nomeComp || "";
              const chv = `${p.turma}|${chaveNome(nomeComp)}|${p.tipo}`;
              let periodo = b.periodo || null;
              if (!periodo && !b.colPeriodos && p.turma && nomeComp) periodo = [1, 2, 3, 4].find((x) => !(usados[chv] || []).includes(x)) || 1;
              p = { ...p, comp: null, nomeComp, periodo, periodoIncerto: !b.periodo && !b.colPeriodos && !!periodo };
              if (periodo && nomeComp) usados[chv] = [...(usados[chv] || []), periodo];
              novos.push(p);
              continue;
            }
            novos.push(p);
            if (p.turma && p.comp && p.periodo) {
              const k = `${p.turma}|${p.comp === "ambos" ? "ia" : p.comp}|${p.tipo}`;
              usados[k] = [...(usados[k] || []), p.periodo];
            }
          }
      } catch (e) {
        console.error("Falha ao ler PDF", e);
        novosAvisos.push(`${f.name}: não foi possível abrir este arquivo. Verifique se não está protegido por senha ou corrompido. (Detalhe: ${String(e?.message || e).slice(0, 140)})`);
      }
    }
    setLendo(null);
    setAvisos(novosAvisos);
    setBlocos((atual) => [...atual, ...novos]);
    setDocs((atual) => [...atual, ...novosDocs]);
    if (entrada.current) entrada.current.value = "";
  }

  const guardarDocs = async () => {
    const escolhidos = docs.filter((d) => d.incluir).map(({ incluir, ...d }) => d);
    if (!escolhidos.length) return;
    setGuardandoDocs(true);
    try {
      const todos = [...(criteriosBase.documentos || []), ...escolhidos].slice(-MAX_DOCUMENTOS);
      await salvarCriterios({ ...criteriosBase, documentos: todos });
      setDocsGuardados(escolhidos.length);
      setDocs([]);
    } catch {
      setAvisos(["Não foi possível guardar os documentos agora. Eles continuam na tela — tente novamente."]);
    }
    setGuardandoDocs(false);
  };

  const atualizar = (id, mudanca) => setBlocos((l) => l.map((b) => (b.id === id ? { ...b, ...mudanca } : b)));

  const prontos = blocos.filter((b) => b.incluir);
  const compOk = (b) => (outros ? !!b.nomeComp?.trim() : !!b.comp);
  const faltando = prontos.filter((b) => !b.turma || !compOk(b) || (!b.periodo && !b.colPeriodos));

  async function gravar() {
    setGravando({ feitos: 0, total: 1 });
    try {
      let alvo = prontos;
      if (outros) {
        // Cadastra o componente (se for novo) e as turmas em que ele aparece, antes de gravar as notas.
        const extras = (criteriosBase.extras || []).map((e) => ({ ...e, turmas: [...(e.turmas || [])] }));
        alvo = prontos.map((b) => {
          const achado = acharComponente(b.nomeComp, b.turma, extras);
          let key = achado?.key;
          if (!key) {
            const novo = novoComponente(b.nomeComp, extras);
            extras.push(novo);
            key = novo.key;
          }
          const ex = extras.find((e) => e.key === key);
          if (ex && !ex.turmas.includes(b.turma)) ex.turmas.push(b.turma);
          return { ...b, comp: key };
        });
        await salvarCriterios({ ...criteriosBase, extras });
      }
      const r = await importarBlocos(alvo, (feitos, total) => setGravando({ feitos, total }));
      setResultado(r);
      setBlocos([]);
    } catch (e) {
      setAvisos(["Não foi possível salvar agora. Seus dados da tela foram mantidos — tente novamente."]);
    }
    setGravando(null);
  }

  return (
    <>
      {!outros && !compacto && (
        <PageHeader eyebrow="Começar" titulo="Envie os arquivos do conselho">
          Envie tudo de uma vez: os PDFs de notas e frequência do diário viram os dados de cada turma, e atas, relatórios e observações em PDF, Word, PowerPoint ou texto viram destaques para projetar no conselho. A leitura acontece no seu computador.
        </PageHeader>
      )}

      <button
        type="button"
        onClick={() => entrada.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setArrastando(true); }}
        onDragLeave={() => setArrastando(false)}
        onDrop={(e) => { e.preventDefault(); setArrastando(false); aoEscolher(e.dataTransfer.files); }}
        disabled={!!lendo || !!gravando}
        className={cx(
          "group flex w-full flex-col items-center gap-3 rounded-3xl border-2 border-dashed px-6 text-center transition-colors", compacto ? "py-7" : "py-12",
          arrastando ? "border-signal bg-signal-soft" : "border-[#8f8872] bg-white hover:border-signal hover:bg-signal-soft/50",
        )}
      >
        <span className={cx("grid place-items-center rounded-full bg-ink text-radar", compacto ? "size-12" : "size-16")}><FileUp className={compacto ? "size-6" : "size-8"} aria-hidden="true" /></span>
        <span className={cx("font-display font-bold", compacto ? "text-xl" : "text-2xl")}>{outros ? "Clique aqui ou arraste os arquivos do outro componente" : "Clique aqui ou arraste os arquivos"}</span>
        <span className="max-w-lg text-muted">Pode selecionar vários de uma vez, de tipos diferentes: PDF, Word, PowerPoint ou texto.</span>
        <span className="rounded-full bg-neutral-soft px-3 py-1 text-sm font-semibold text-ink">Diário (&ldquo;Relatório anual de avaliação&rdquo;, &ldquo;Controle de frequência&rdquo;) · atas e relatórios</span>
      </button>
      <input ref={entrada} type="file" accept={EXTENSOES_ACEITAS} multiple className="sr-only" tabIndex={-1} aria-label="Escolher arquivos" onChange={(e) => aoEscolher(e.target.files)} />

      {lendo && (
        <Card className="mt-6" role="status">
          <p className="flex items-center gap-2 font-semibold"><Loader className="size-5 animate-spin" aria-hidden="true" /> Lendo {lendo.arquivo} ({lendo.indice} de {lendo.quantos})</p>
          <p className="mb-2 text-sm text-muted">{lendo.semPagina ? "Procurando os assuntos do documento…" : `Página ${lendo.pagina} de ${lendo.total}`}</p>
          <Barra pct={lendo.semPagina ? 60 : Math.round((lendo.pagina / lendo.total) * 100)} />
        </Card>
      )}

      {avisos.length > 0 && (
        <div role="alert" className="mt-6 space-y-2">
          {avisos.map((a, i) => (
            <p key={i} className="flex items-start gap-2 rounded-xl border border-[#d9b36a] bg-warn-soft px-4 py-3 font-medium text-ink"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden="true" /> {a}</p>
          ))}
        </div>
      )}

      {resultado && (
        <Card className="mt-6 border-ok" role="status">
          <h2 className="flex items-center gap-2 text-xl font-bold text-ok"><CircleCheck className="size-6" aria-hidden="true" /> Importação concluída</h2>
          <p className="mt-1">{resultado.alunos} aluno(s) atualizados, sendo {resultado.novos} novo(s). {compacto ? "Os indicadores desta página já foram atualizados com os novos dados." : "Notas e frequência já aparecem nos painéis, gráficos e alertas."}{outros && !compacto ? " O novo componente já está nas turmas, no levantamento e nos gráficos." : ""}</p>
          <div className={cx("mt-4 flex flex-wrap gap-2", compacto && "hidden")}>
            <Link to="/" className={botao("sinal")}>Ver alertas <ArrowRight className="size-5" aria-hidden="true" /></Link>
            <Link to="/alunos" className={botao("claro")}>Ver alunos</Link>
            {outros && <Link to="/graficos" className={botao("claro")}>Ver gráficos por curso</Link>}
            <Link to="/levantamento" className={botao("claro")}>Ver o que falta importar</Link>
          </div>
        </Card>
      )}

      {docsGuardados > 0 && (
        <Card className="mt-6 border-ok" role="status">
          <h2 className="flex items-center gap-2 text-xl font-bold text-ok"><CircleCheck className="size-6" aria-hidden="true" /> {docsGuardados} documento(s) guardado(s) para o conselho</h2>
          <p className="mt-1">Os destaques já entram na apresentação do Conselho de Classe, junto com os resultados das turmas.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/apresentacao-conselho" className={botao("sinal")}>Ver a apresentação do conselho <ArrowRight className="size-5" aria-hidden="true" /></Link>
          </div>
        </Card>
      )}

      {docs.length > 0 && (
        <section aria-labelledby="docs-lidos" className="mt-8">
          <h2 id="docs-lidos" className="text-2xl font-bold">Documentos para o conselho</h2>
          <p className="mb-4 text-muted">Estes arquivos não são do diário, então foram lidos como texto. Confira os destaques encontrados e guarde os que servem.</p>
          <ul className="space-y-4">
            {docs.map((d) => (
              <li key={d.id}>
                <CartaoDocumento
                  doc={d}
                  alunos={alunos}
                  criterios={criterios}
                  controle={
                    <div className="flex items-center gap-2">
                      <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold">
                        <input type="checkbox" className="size-5 accent-[#0b6e6e]" checked={d.incluir} onChange={(e) => setDocs((l) => l.map((x) => (x.id === d.id ? { ...x, incluir: e.target.checked } : x)))} /> Guardar
                      </label>
                      <button type="button" className="grid size-11 place-items-center rounded-xl border border-line hover:bg-neutral-soft" onClick={() => setDocs((l) => l.filter((x) => x.id !== d.id))} aria-label={`Descartar ${d.nome}`}><X className="size-5" aria-hidden="true" /></button>
                    </div>
                  }
                />
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
            <p className="text-sm text-muted">{docs.filter((d) => d.incluir).length} documento(s) selecionado(s). Fica guardado só o resumo, não o arquivo.</p>
            <button type="button" onClick={guardarDocs} disabled={guardandoDocs || !docs.some((d) => d.incluir)} className={botao("sinal")}><CircleCheck className="size-5" aria-hidden="true" /> {guardandoDocs ? "Guardando…" : "Guardar para o conselho"}</button>
          </div>
        </section>
      )}

      {blocos.length > 0 && (
        <section aria-labelledby="conf" className="mt-8">
          <h2 id="conf" className="text-2xl font-bold">Confira a leitura</h2>
          <p className="mb-4 text-muted">Cada bloco abaixo é um relatório encontrado nos PDFs. Ajuste o que estiver errado antes de importar.</p>
          <datalist id="lista-comp">
            {extrasCadastrados.map((e) => <option key={e.key} value={e.nome} />)}
          </datalist>
          <ul className="space-y-4">
            {blocos.map((b) => {
              const itens = valoresDoBloco(b).length;
              const permitidos = b.turma ? componentesDaTurma(b.turma) : ["robotica", "ia"];
              const incompleto = !b.turma || !compOk(b) || (!b.periodo && !b.colPeriodos);
              return (
                <li key={b.id}>
                  <Card className={cx(!b.incluir && "opacity-60", b.incluir && incompleto && "border-[#d9b36a]")}>
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 font-bold"><FileText className="size-5 shrink-0 text-signal" aria-hidden="true" /> <span className="truncate">{b.arquivo}</span></p>
                        <p className="text-sm text-muted">Página(s) {b.paginas[0]}{b.paginas.length > 1 ? `–${b.paginas[b.paginas.length - 1]}` : ""} · {b.linhas.length} aluno(s) lidos · {itens} valor(es) reconhecidos</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tom={b.tipo === "notas" ? "signal" : "warn"}>{b.tipo === "notas" ? "Notas" : "Frequência"}</Badge>
                        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold">
                          <input type="checkbox" className="size-5 accent-[#0b6e6e]" checked={b.incluir} onChange={(e) => atualizar(b.id, { incluir: e.target.checked })} /> Importar
                        </label>
                        <button type="button" className="grid size-11 place-items-center rounded-xl border border-line hover:bg-neutral-soft" onClick={() => setBlocos((l) => l.filter((x) => x.id !== b.id))} aria-label={`Descartar leitura de ${b.arquivo}`}><X className="size-5" aria-hidden="true" /></button>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label htmlFor={`t-${b.id}`} className="mb-1 block text-sm font-semibold">Turma</label>
                        <select id={`t-${b.id}`} className={inputCls} value={b.turma || ""} onChange={(e) => { const t = e.target.value || null; const perm = t ? componentesDaTurma(t) : []; atualizar(b.id, { turma: t, comp: perm.length === 1 ? perm[0] : perm.includes(b.comp) || b.comp === "ambos" ? b.comp : null }); }}>
                          <option value="">Escolha a turma…</option>
                          {CODIGOS.map((c) => <option key={c} value={c}>Turma {c}</option>)}
                        </select>
                      </div>
                      {outros ? (
                        <div>
                          <label htmlFor={`c-${b.id}`} className="mb-1 block text-sm font-semibold">Nome do componente</label>
                          <input id={`c-${b.id}`} list={`lista-comp`} className={inputCls} value={b.nomeComp || ""} placeholder="Ex.: Matemática" onChange={(e) => atualizar(b.id, { nomeComp: e.target.value })} />
                        </div>
                      ) : (
                      <div>
                        <label htmlFor={`c-${b.id}`} className="mb-1 block text-sm font-semibold">Componente</label>
                        <select id={`c-${b.id}`} className={inputCls} value={b.comp || ""} onChange={(e) => atualizar(b.id, { comp: e.target.value || null })}>
                          <option value="">Escolha…</option>
                          {permitidos.map((k) => <option key={k} value={k}>{COMPONENTES[k].nome}</option>)}
                          {b.tipo === "frequencia" && permitidos.length > 1 && <option value="ambos">Os dois (mesma frequência)</option>}
                        </select>
                      </div>
                      )}
                      <div>
                        <label htmlFor={`p-${b.id}`} className="mb-1 block text-sm font-semibold">Período</label>
                        {b.colPeriodos ? (
                          <p id={`p-${b.id}`} className="flex min-h-11 items-center rounded-xl bg-neutral-soft px-3 text-sm font-medium">Colunas: {b.colPeriodos.map((p) => rotuloPeriodo(p, criterios, true)).join(", ")}</p>
                        ) : (
                          <select id={`p-${b.id}`} className={inputCls} value={b.periodo || ""} onChange={(e) => atualizar(b.id, { periodo: e.target.value ? Number(e.target.value) : null })}>
                            <option value="">Escolha…</option>
                            {Array.from({ length: criterios.periodos }, (_, i) => i + 1).map((p) => <option key={p} value={p}>{rotuloPeriodo(p, criterios)}</option>)}
                            <option value={PERIODO_FINAL}>{rotuloPeriodo(PERIODO_FINAL, criterios)} (aprovado ou reprovado)</option>
                          </select>
                        )}
                        {b.colPeriodos && !outros && (
                          <button type="button" onClick={() => atualizar(b.id, { colPeriodos: null, periodo: PERIODO_FINAL, periodoIncerto: false })} className="mt-2 min-h-11 rounded-xl px-3 text-sm font-semibold text-brand underline">Este arquivo é o resultado final</button>
                        )}
                        {b.periodo === PERIODO_FINAL && <p className="mt-2 text-sm text-muted">Vale como resultado do ano: o site mostra se o estudante foi aprovado ou reprovado por nota ou por falta.</p>}
                      </div>
                      {b.tipo === "frequencia" && (
                        <div>
                          <label htmlFor={`m-${b.id}`} className="mb-1 block text-sm font-semibold">Os números são…</label>
                          <select id={`m-${b.id}`} className={inputCls} value={b.modo} onChange={(e) => atualizar(b.id, { modo: e.target.value })}>
                            <option value="percent">Percentual de presença</option>
                            <option value="faltas">Quantidade de faltas</option>
                          </select>
                        </div>
                      )}
                    </div>
                    {b.periodoIncerto && b.periodo && <p className="mt-3 text-sm text-warn">O PDF não informa o período; sugerimos o próximo ainda vazio. Confirme acima.</p>}
                    {b.incluir && incompleto && <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-danger"><TriangleAlert className="size-4" aria-hidden="true" /> Falta informar turma, {outros ? "nome do componente" : "componente"} ou período.</p>}
                    <details className="mt-3">
                      <summary className="cursor-pointer text-sm font-semibold text-signal">Ver primeiros alunos lidos</summary>
                      <ul className="mt-2 grid gap-x-6 text-sm sm:grid-cols-2">
                        {b.linhas.slice(0, 6).map((l, i) => (
                          <li key={i} className="flex justify-between gap-3 border-b border-line py-1"><span className="truncate">{l.nome}</span><span className="num text-muted">{l.valores.map((v) => (v ? v.n : "–")).join(" · ")}</span></li>
                        ))}
                      </ul>
                    </details>
                  </Card>
                </li>
              );
            })}
          </ul>

          <div className="sticky bottom-3 mt-6 rounded-2xl border border-line bg-white p-4 shadow-lg">
            {gravando ? (
              <div role="status">
                <p className="mb-2 font-semibold">Salvando {gravando.feitos} de {gravando.total} aluno(s)…</p>
                <Barra pct={Math.round((gravando.feitos / gravando.total) * 100)} />
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">{prontos.length} relatório(s) selecionado(s){faltando.length ? ` · ${faltando.length} precisam de ajuste` : ""}.</p>
                <button type="button" onClick={gravar} disabled={!prontos.length || faltando.length > 0} className={botao("sinal")}><CircleCheck className="size-5" aria-hidden="true" /> Importar para as turmas</button>
              </div>
            )}
          </div>
        </section>
      )}

      {!compacto && !blocos.length && !docs.length && !lendo && !resultado && !docsGuardados && (
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ["Envie", "Clique na área acima e escolha os PDFs de notas e frequência e, se quiser, atas e relatórios do conselho em PDF ou Word."],
            ["Confira", outros ? "Confirme o nome do componente, a turma e o período reconhecidos." : "O sistema mostra turma, componente e período reconhecidos."],
            ["Importe", "Cada dado vai para a turma certa e os documentos viram destaques para o conselho."],
          ].map(([t, d], i) => (
            <li key={t} className="rounded-2xl border border-line bg-white p-5">
              <span className="grid size-8 place-items-center rounded-full bg-amber font-bold text-ink">{i + 1}</span>
              <h2 className="mt-3 text-lg font-bold">{t}</h2>
              <p className="text-muted">{d}</p>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
