import { useCallback, useEffect, useMemo, useState } from "react";
import { Archive, Download, History, RotateCcw, Trash2, Eraser, CircleCheck, TriangleAlert, ChevronDown } from "lucide-react";
import { Badge, Campo, Card, PageHeader, Vazio, botao, inputCls } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import {
  PARTES, apagarCiclo, contar, criteriosLimpos, criteriosRestaurados, guardarCiclo,
  lerCiclo, listarCiclos, montarCopia, sugestaoDeNome,
} from "../lib/ciclos.js";

const TODAS = PARTES.map((p) => p.id);
const dataCurta = (iso) => {
  const d = new Date(String(iso || "").replace(" ", "T"));
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("pt-BR");
};

function Aviso({ msg }) {
  if (!msg) return null;
  return (
    <p role={msg.erro ? "alert" : "status"} className={msg.erro ? "mt-3 flex items-start gap-2 font-semibold text-danger" : "mt-3 flex items-start gap-2 font-semibold text-ok"}>
      {msg.erro ? <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}
      <span>{msg.t}</span>
    </p>
  );
}

function useLimpeza() {
  const { alunos, criteriosBase, salvarCriterios, limparAlunos } = useRadar();
  // Guarda (se pedido) e só depois limpa; se guardar falhar, nada é apagado.
  return useCallback(
    async (partes, titulo) => {
      if (titulo) {
        const { resumo, dados } = montarCopia(partes, alunos, criteriosBase);
        await guardarCiclo(titulo, resumo, dados);
      }
      if (partes.includes("alunos")) await limparAlunos();
      if (partes.some((p) => p !== "alunos")) await salvarCriterios(criteriosLimpos(criteriosBase, partes));
    },
    [alunos, criteriosBase, salvarCriterios, limparAlunos],
  );
}

function Encerrar({ aoMudar }) {
  const { alunos, criteriosBase } = useRadar();
  const limpar = useLimpeza();
  const n = useMemo(() => contar(alunos, criteriosBase), [alunos, criteriosBase]);
  const [nome, setNome] = useState(() => sugestaoDeNome());
  const [partes, setPartes] = useState(["pla", "conselho", "preench"]);
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState(null);
  const alternar = (id) => setPartes((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const total = partes.reduce((s, p) => s + (n[p] || 0), 0);

  async function encerrar() {
    if (!nome.trim()) { setMsg({ erro: true, t: "Escreva um nome para este semestre, por exemplo “1º semestre de 2026”." }); return; }
    if (!partes.length) { setMsg({ erro: true, t: "Marque pelo menos uma parte para guardar e limpar." }); return; }
    if (!window.confirm(`Guardar “${nome.trim()}” no histórico e limpar o que está marcado? Você poderá trazer tudo de volta depois pelo histórico.`)) return;
    setOcupado(true);
    setMsg(null);
    try {
      await limpar(partes, nome.trim());
      setMsg({ erro: false, t: `“${nome.trim()}” foi guardado no histórico. As partes marcadas estão limpas e esperando as novas informações.` });
      setNome("");
      aoMudar();
    } catch {
      setMsg({ erro: true, t: "Não foi possível guardar agora, então nada foi apagado. Tente de novo." });
    }
    setOcupado(false);
  }

  return (
    <Card as="section" aria-labelledby="sem-encerrar">
      <h2 id="sem-encerrar" className="mb-1 flex items-center gap-2 text-xl font-bold"><Archive className="size-5 text-signal" aria-hidden="true" /> Encerrar o semestre e começar um novo</h2>
      <p className="mb-4 text-sm text-muted">Quando um Conselho de classe ou PLA coletivo termina, guarde tudo no histórico. As partes marcadas ficam vazias, prontas para receber os arquivos do próximo.</p>
      <Campo id="sem-nome" rotulo="Nome deste semestre" className="mb-4 max-w-md">
        <input id="sem-nome" value={nome} onChange={(e) => setNome(e.target.value)} className={inputCls} placeholder="1º semestre de 2026" />
      </Campo>
      <fieldset className="mb-4">
        <legend className="mb-2 text-sm font-semibold">O que guardar e limpar</legend>
        <ul className="space-y-2">
          {PARTES.map((p) => (
            <li key={p.id}>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-3">
                <input type="checkbox" checked={partes.includes(p.id)} onChange={() => alternar(p.id)} className="mt-1 size-5 shrink-0" />
                <span>
                  <span className="block font-semibold">{p.rotulo} <span className="text-sm font-normal text-muted">· {n[p.id]} {p.id === "alunos" ? (n[p.id] === 1 ? "aluno" : "alunos") : "item(ns)"}</span></span>
                  <span className="block text-sm text-muted">{p.dica}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      {partes.length > 0 && total === 0 && <p className="mb-3 text-sm text-muted">As partes marcadas já estão vazias agora. Nada para guardar.</p>}
      <button type="button" onClick={encerrar} disabled={ocupado || !partes.length || total === 0} className={botao("sinal")}><Archive className="size-5" aria-hidden="true" /> {ocupado ? "Guardando…" : "Guardar no histórico e limpar"}</button>
      <Aviso msg={msg} />
    </Card>
  );
}

function LimparTudo({ aoMudar }) {
  const { alunos, criteriosBase } = useRadar();
  const limpar = useLimpeza();
  const n = useMemo(() => contar(alunos, criteriosBase), [alunos, criteriosBase]);
  const [guardar, setGuardar] = useState(true);
  const [palavra, setPalavra] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState(null);
  const vazio = n.pla + n.conselho + n.preench + n.alunos === 0;

  async function apagar() {
    setOcupado(true);
    setMsg(null);
    try {
      await limpar(TODAS, guardar ? `Cópia antes de limpar tudo, ${new Date().toLocaleDateString("pt-BR")}` : null);
      setPalavra("");
      setMsg({ erro: false, t: guardar ? "Tudo foi limpo. Uma cópia ficou no histórico, caso você precise." : "Tudo foi limpo." });
      aoMudar();
    } catch {
      setMsg({ erro: true, t: "Não foi possível limpar agora. Se a cópia não foi guardada, nada foi apagado. Tente de novo." });
    }
    setOcupado(false);
  }

  return (
    <Card as="section" aria-labelledby="sem-limpar">
      <h2 id="sem-limpar" className="mb-1 flex items-center gap-2 text-xl font-bold"><Eraser className="size-5 text-danger" aria-hidden="true" /> Limpar todos os dados</h2>
      <p className="mb-4 text-sm text-muted">Apaga alunos, notas, frequências, documentos do Conselho e do PLA coletivo e os preenchimentos. Os acessos (logins) e os critérios, como média e frequência mínima, continuam.</p>
      <label className="mb-4 flex min-h-11 cursor-pointer items-start gap-3">
        <input type="checkbox" checked={guardar} onChange={(e) => setGuardar(e.target.checked)} className="mt-1 size-5 shrink-0" />
        <span className="text-sm font-semibold">Guardar uma cópia no histórico antes de limpar (recomendado)</span>
      </label>
      <Campo id="sem-palavra" rotulo="Para confirmar, digite LIMPAR" className="mb-4 max-w-xs">
        <input id="sem-palavra" value={palavra} onChange={(e) => setPalavra(e.target.value)} autoComplete="off" className={inputCls} />
      </Campo>
      <button type="button" onClick={apagar} disabled={ocupado || vazio || palavra.trim().toUpperCase() !== "LIMPAR"} className={botao("perigo")}><Trash2 className="size-5" aria-hidden="true" /> {ocupado ? "Limpando…" : "Limpar tudo"}</button>
      {vazio && <p className="mt-3 text-sm text-muted">Não há nada para limpar agora.</p>}
      <Aviso msg={msg} />
    </Card>
  );
}

function Item({ ciclo, aoMudar }) {
  const { alunos, criteriosBase, salvarCriterios, restaurarAlunos } = useRadar();
  const [aberto, setAberto] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState(null);
  const r = ciclo.resumo || {};
  const tem = (p) => (r.partes || []).includes(p);

  async function baixar() {
    setOcupado(true);
    setMsg(null);
    try {
      const reg = await lerCiclo(ciclo.id);
      const blob = new Blob([JSON.stringify({ semestre: ciclo.titulo, guardado_em: ciclo.created, ...reg.dados }, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `semestre-${ciclo.titulo.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setMsg({ erro: false, t: "Arquivo baixado." });
    } catch {
      setMsg({ erro: true, t: "Não foi possível baixar agora. Tente de novo." });
    }
    setOcupado(false);
  }

  async function trazer() {
    const aviso = `Trazer “${ciclo.titulo}” de volta? O que está nas mesmas partes agora será substituído${tem("alunos") ? " (alunos com o mesmo nome na mesma turma recebem as notas guardadas)" : ""}. Guarde o semestre atual no histórico antes, se ainda precisar dele.`;
    if (!window.confirm(aviso)) return;
    setOcupado(true);
    setMsg(null);
    try {
      const reg = await lerCiclo(ciclo.id);
      const d = reg.dados || {};
      if (d.alunos) await restaurarAlunos(d.alunos);
      if (d.pla || d.conselho || d.preench) await salvarCriterios(criteriosRestaurados(criteriosBase, d));
      setMsg({ erro: false, t: "Pronto: o semestre voltou para as abas de origem." });
      aoMudar();
    } catch {
      setMsg({ erro: true, t: "Não foi possível trazer de volta agora. Tente de novo." });
    }
    setOcupado(false);
  }

  async function apagar() {
    if (!window.confirm(`Apagar “${ciclo.titulo}” do histórico? Isso não tem volta.`)) return;
    setOcupado(true);
    try {
      await apagarCiclo(ciclo.id);
      aoMudar();
    } catch {
      setMsg({ erro: true, t: "Não foi possível apagar agora. Tente de novo." });
      setOcupado(false);
    }
  }

  return (
    <li className="py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold">{ciclo.titulo}</p>
          <p className="mb-1 text-sm text-muted">Guardado em {dataCurta(ciclo.created)}</p>
          <p className="flex flex-wrap gap-1.5">
            {tem("pla") && <Badge tom="signal">PLA: {(r.nomesPla || []).length} doc.</Badge>}
            {tem("conselho") && <Badge tom="signal">Conselho: {(r.nomesConselho || []).length} doc.</Badge>}
            {tem("preench") && <Badge tom="neutral">Preenchimentos</Badge>}
            {tem("alunos") && <Badge tom="neutral">{r.alunos || 0} alunos</Badge>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setAberto((v) => !v)} aria-expanded={aberto} className={botao("claro")}><ChevronDown className={aberto ? "size-5 rotate-180" : "size-5"} aria-hidden="true" /> {aberto ? "Fechar" : "Ver o que foi guardado"}</button>
          <button type="button" onClick={baixar} disabled={ocupado} className={botao("claro")}><Download className="size-5" aria-hidden="true" /> Baixar</button>
          <button type="button" onClick={trazer} disabled={ocupado} className={botao("claro")}><RotateCcw className="size-5" aria-hidden="true" /> Trazer de volta</button>
          <button type="button" onClick={apagar} disabled={ocupado} className={botao("perigo")}><Trash2 className="size-5" aria-hidden="true" /> Apagar<span className="sr-only"> {ciclo.titulo} do histórico</span></button>
        </div>
      </div>
      {aberto && (
        <div className="mt-3 grid gap-3 rounded-xl border border-line bg-paper p-3 text-sm md:grid-cols-2">
          {tem("pla") && <div><p className="mb-1 font-bold">PLA coletivo</p>{(r.nomesPla || []).length ? <ul className="list-disc pl-5">{r.nomesPla.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p className="text-muted">Nenhum documento.</p>}</div>}
          {tem("conselho") && <div><p className="mb-1 font-bold">Conselho de classe</p>{(r.nomesConselho || []).length ? <ul className="list-disc pl-5">{r.nomesConselho.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p className="text-muted">Nenhum documento.</p>}</div>}
          {tem("preench") && <div><p className="mb-1 font-bold">Preenchimentos</p><p>{r.preench || 0} registro(s) de acompanhamento e andamento.</p></div>}
          {tem("alunos") && <div><p className="mb-1 font-bold">Estudantes</p><p>{r.alunos || 0} alunos nas turmas {(r.turmas || []).join(", ") || "—"}.</p></div>}
        </div>
      )}
      <Aviso msg={msg} />
    </li>
  );
}

function Historico({ versao, aoMudar }) {
  const [lista, setLista] = useState(null);
  const [erro, setErro] = useState(false);
  useEffect(() => {
    const ctl = new AbortController();
    setErro(false);
    listarCiclos(ctl.signal).then(setLista).catch((e) => { if (!ctl.signal.aborted && e?.isAbort !== true) setErro(true); });
    return () => ctl.abort();
  }, [versao]);
  return (
    <Card as="section" aria-labelledby="sem-hist">
      <h2 id="sem-hist" className="mb-1 flex items-center gap-2 text-xl font-bold"><History className="size-5 text-signal" aria-hidden="true" /> Histórico de semestres</h2>
      <p className="mb-3 text-sm text-muted">Tudo o que foi guardado fica aqui. Você pode ver, baixar, trazer de volta ou apagar.</p>
      {erro ? <p role="alert" className="font-semibold text-danger">Não foi possível carregar o histórico agora. Atualize a página.</p>
        : !lista ? <p className="text-muted">Carregando…</p>
        : !lista.length ? <Vazio icon={Archive} titulo="Nenhum semestre guardado ainda">Quando você encerrar um semestre, ele aparece aqui.</Vazio>
        : <ul className="divide-y divide-line">{lista.map((c) => <Item key={c.id} ciclo={c} aoMudar={aoMudar} />)}</ul>}
    </Card>
  );
}

export default function Semestres() {
  const [versao, setVersao] = useState(0);
  const mudar = useCallback(() => setVersao((v) => v + 1), []);
  return (
    <>
      <PageHeader eyebrow="Reservado" titulo="Semestres e limpeza de dados">
        A cada Conselho de classe ou PLA coletivo, guarde o que foi enviado e deixe o Radar limpo para o próximo. Se precisar, limpe tudo de uma vez.
      </PageHeader>
      <div className="grid gap-5">
        <Encerrar aoMudar={mudar} />
        <Historico versao={versao} aoMudar={mudar} />
        <LimparTudo aoMudar={mudar} />
      </div>
    </>
  );
}
