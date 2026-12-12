import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import * as Tabs from "@radix-ui/react-tabs";
import Copy from "icon:link";
import Target from "icon:crosshair";
import FileText from "icon:file-text";
import External from "icon:external-link";
import Refresh from "icon:refresh-cw";
import Trash from "icon:trash-2";
import CalendarPlus from "icon:calendar-plus";
import Printer from "icon:printer";
import { pb } from "../lib/pb";
import {
  CONFIG_PADRAO,
  addDias,
  fmtDataCurta,
  fmtDia,
  fmtMin,
  fontesDaMateria,
  gerarCronograma,
  gerarICS,
  isoHoje,
  parseISO,
  toISO,
} from "../lib/plano";
import AulasGratis from "../components/AulasGratis";
import Exercicios from "../components/Exercicios";
import Desempenho from "../components/Desempenho";
import Simulado from "../components/Simulado";
import Reforco from "../components/Reforco";
import RitmoForm from "../components/RitmoForm";

function inicioDaSemana(iso) {
  const d = parseISO(iso);
  const dif = (d.getDay() + 6) % 7;
  return toISO(addDias(d, -dif));
}

function Estatistica({ rotulo, valor, destaque }) {
  return (
    <div className={`rounded-xl border-2 border-ink p-3 sm:p-4 ${destaque ? "bg-marker" : "bg-card"}`}>
      <p className="text-sm font-bold text-ink-soft">{rotulo}</p>
      <p className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{valor}</p>
    </div>
  );
}

function Sessao({ s, feito, alternar, topico, aulas, exercicios, banca, acoes }) {
  const idCheck = `sessao-${s.id}`;
  const chave = s.id.replace(/^m-/, "");
  return (
    <li className={`rounded-xl border-2 border-ink p-3 ${feito ? "bg-green-soft" : "bg-card"}`}>
      <div className="flex items-start gap-3">
        <input id={idCheck} type="checkbox" className="check mt-0.5" checked={feito} onChange={() => alternar(s.id)} />
        <div className="min-w-0 flex-1">
          <label htmlFor={idCheck} className={`block cursor-pointer font-bold leading-snug ${feito ? "line-through decoration-2" : ""}`}>
            {s.titulo}
          </label>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className={`chip ${s.tipo === "aula" ? "" : "bg-marker"}`}>{s.disciplina}</span>
            <span className="chip">{fmtMin(s.min)}</span>
            {s.tipo !== "aula" && <span className="chip bg-ink text-paper">{s.tipo === "simulado" ? "Simulado" : "Revisão"}</span>}
          </div>
        </div>
      </div>
      {s.tipo === "aula" && (
        <>
          <AulasGratis
            disciplina={s.disciplina}
            topico={s.titulo}
            tkey={chave}
            aulas={aulas[chave] || []}
            banca={banca}
            aoAdicionar={acoes.adicionarAula}
            aoRemover={acoes.removerAula}
            aoAlternarVisto={acoes.alternarVisto}
          />
          <Exercicios
            disciplina={s.disciplina}
            topico={s.titulo}
            tkey={chave}
            detalhe={topico?.detalhe}
            dados={exercicios[chave]}
            banca={banca}
            aoRegistrar={acoes.registrarEx}
            aoNota={acoes.notaEx}
            aoZerar={acoes.zerarEx}
          />
        </>
      )}
      {topico?.detalhe && (
        <details className="mt-2">
          <summary className="min-h-8 cursor-pointer text-sm font-bold text-ink-soft underline">O que cai neste tópico</summary>
          <p className="mt-1 text-sm leading-relaxed text-ink">{topico.detalhe}</p>
        </details>
      )}
    </li>
  );
}

const ABAS = ["cronograma", "materias", "simulado", "reforco", "desempenho", "ritmo"];

function PlanoView({ rec }) {
  const navigate = useNavigate();
  const disciplinas = useMemo(() => (Array.isArray(rec.disciplinas) ? rec.disciplinas : []), [rec.disciplinas]);
  const [cfg, setCfg] = useState({ ...CONFIG_PADRAO, ...(rec.config || {}) });
  const [prog, setProg] = useState(rec.progresso && typeof rec.progresso === "object" ? rec.progresso : {});
  const [aulas, setAulas] = useState(rec.aulas && typeof rec.aulas === "object" ? rec.aulas : {});
  const [exercicios, setExercicios] = useState(rec.exercicios && typeof rec.exercicios === "object" ? rec.exercicios : {});
  const [status, setStatus] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [soPendentes, setSoPendentes] = useState(false);
  const [confirmaExcluir, setConfirmaExcluir] = useState(false);
  const [sp, setSp] = useSearchParams();
  const abaUrl = sp.get("aba");
  const aba = ABAS.includes(abaUrl) ? abaUrl : "cronograma";
  const setAba = (v) => setSp(v === "cronograma" ? {} : { aba: v });
  const timers = useRef({});

  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach(clearTimeout);
  }, []);

  const salvar = useCallback(
    (campo, valor) => {
      setStatus("salvando");
      clearTimeout(timers.current[campo]);
      timers.current[campo] = setTimeout(() => {
        pb.collection("planos")
          .update(rec.id, { [campo]: valor }, { requestKey: null })
          .then(() => setStatus("salvo"))
          .catch(() => setStatus("erro"));
      }, 500);
    },
    [rec.id],
  );

  const progRef = useRef(prog);
  const aulasRef = useRef(aulas);

  const alternar = (id) => {
    const novo = { ...progRef.current };
    if (novo[id]) delete novo[id];
    else novo[id] = true;
    progRef.current = novo;
    setProg(novo);
    salvar("progresso", novo);
  };

  const adicionarAula = (tkey, aula) => {
    const novo = { ...aulasRef.current, [tkey]: [...(aulasRef.current[tkey] || []), aula] };
    aulasRef.current = novo;
    setAulas(novo);
    salvar("aulas", novo);
  };
  const removerAula = (tkey, i) => {
    const lista = (aulasRef.current[tkey] || []).filter((_, idx) => idx !== i);
    const novo = { ...aulasRef.current, [tkey]: lista };
    if (!lista.length) delete novo[tkey];
    aulasRef.current = novo;
    setAulas(novo);
    salvar("aulas", novo);
  };

  const exRef = useRef(exercicios);
  const gravarEx = (novo) => {
    exRef.current = novo;
    setExercicios(novo);
    salvar("exercicios", novo);
  };
  const registrarEx = (k, feitas, acertos) => {
    const at = exRef.current[k] || {};
    gravarEx({
      ...exRef.current,
      [k]: { ...at, feitas: (Number(at.feitas) || 0) + feitas, acertos: (Number(at.acertos) || 0) + acertos, ultima: isoHoje() },
    });
  };
  const notaEx = (k, nota) => {
    const at = exRef.current[k] || {};
    if (!nota && !at.feitas) {
      const { [k]: _omit, ...resto } = exRef.current;
      return gravarEx(resto);
    }
    gravarEx({ ...exRef.current, [k]: { ...at, nota } });
  };
  const zerarEx = (k) => {
    const at = exRef.current[k] || {};
    gravarEx({ ...exRef.current, [k]: { ...at, feitas: 0, acertos: 0 } });
  };
  const responderSim = (q, idx) => {
    const base = { ...exRef.current };
    const atual = base._sim || { respostas: {}, hist: [] };
    base._sim = { ...atual, respostas: { ...atual.respostas, [q.id]: idx } };
    if (q.ti >= 0) {
      const k = `${q.di}-${q.ti}`;
      const at = base[k] || {};
      base[k] = { ...at, feitas: (Number(at.feitas) || 0) + 1, acertos: (Number(at.acertos) || 0) + (idx === q.r ? 1 : 0), ultima: isoHoje() };
    }
    gravarEx(base);
  };
  const refazerSim = (entrada) => {
    const atual = exRef.current._sim || { respostas: {}, hist: [] };
    gravarEx({ ...exRef.current, _sim: { respostas: {}, hist: entrada ? [...(atual.hist || []), entrada] : atual.hist || [] } });
  };
  const registrarNoTopico = (base, q, idx) => {
    if (q.ti >= 0) {
      const k = `${q.di}-${q.ti}`;
      const at = base[k] || {};
      base[k] = { ...at, feitas: (Number(at.feitas) || 0) + 1, acertos: (Number(at.acertos) || 0) + (idx === q.r ? 1 : 0), ultima: isoHoje() };
    }
  };
  const responderRef = (q, idx) => {
    const base = { ...exRef.current };
    const atual = base._ref || { ids: [], respostas: {}, vistas: [], rodada: 0 };
    base._ref = { ...atual, respostas: { ...atual.respostas, [q.id]: idx } };
    registrarNoTopico(base, q, idx);
    gravarEx(base);
  };
  const iniciarRef = (ids, vistas) => {
    const atual = exRef.current._ref || { rodada: 0 };
    gravarEx({ ...exRef.current, _ref: { ids, respostas: {}, vistas, rodada: (atual.rodada || 0) + 1 } });
  };
  const alternarVisto = (k, i) => {
    const lista = (aulasRef.current[k] || []).map((a, idx) => (idx === i ? { ...a, visto: !a.visto } : a));
    const novo = { ...aulasRef.current, [k]: lista };
    aulasRef.current = novo;
    setAulas(novo);
    salvar("aulas", novo);
  };
  const acoes = { adicionarAula, removerAula, alternarVisto, registrarEx, notaEx, zerarEx };
  const banca = cfg.banca || "";

  const alterarCfg = (nova) => {
    setCfg(nova);
    salvar("config", nova);
  };
  const replanejar = () => {
    const nova = { ...cfg, inicio: isoHoje(), pular: Object.keys(prog).filter((k) => prog[k]) };
    alterarCfg(nova);
    setAba("cronograma");
  };

  const crono = useMemo(() => gerarCronograma(disciplinas, cfg), [disciplinas, cfg]);
  const hoje = isoHoje();

  const totalTopicos = disciplinas.reduce((s, d) => s + d.topicos.length, 0);
  const feitosTopicos = disciplinas.reduce((s, d, di) => s + d.topicos.filter((_, ti) => prog[`${di}-${ti}`]).length, 0);
  const pct = totalTopicos ? Math.round((feitosTopicos / totalTopicos) * 100) : 0;

  const todasSessoes = crono.dias.flatMap((d) => d.sessoes.map((s) => ({ ...s, iso: d.iso })));
  const pendMin = todasSessoes.filter((s) => !prog[s.id]).reduce((s, i) => s + i.min, 0);
  const atrasadas = todasSessoes.filter((s) => s.iso < hoje && !prog[s.id]).length;
  const diasProva = cfg.dataProva ? Math.ceil((parseISO(cfg.dataProva) - parseISO(hoje)) / 86400000) : null;

  const semanas = useMemo(() => {
    const mapa = new Map();
    crono.dias.forEach((d) => {
      const chave = inicioDaSemana(d.iso);
      if (!mapa.has(chave)) mapa.set(chave, []);
      mapa.get(chave).push(d);
    });
    return [...mapa.entries()];
  }, [crono]);

  const diaFoco =
    crono.dias.find((d) => d.iso >= hoje && d.sessoes.some((s) => !prog[s.id])) || crono.dias.find((d) => d.sessoes.some((s) => !prog[s.id]));

  const baixarAgenda = () => {
    const arquivo = new Blob([gerarICS(crono, rec.titulo, prog, cfg.dataProva)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(arquivo);
    const a = document.createElement("a");
    a.href = url;
    a.download = "plano-de-estudos.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const irParaHoje = () => {
    setAba("cronograma");
    setTimeout(() => {
      const alvo = crono.dias.find((d) => d.iso >= hoje) || crono.dias[crono.dias.length - 1];
      if (alvo) document.getElementById(`dia-${alvo.iso}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const copiarLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      window.prompt("Copie o endereço do seu plano:", window.location.href);
    }
  };

  const excluir = async () => {
    try {
      await pb.collection("planos").delete(rec.id, { requestKey: null });
      navigate("/planos");
    } catch {
      setStatus("erro");
    }
  };

  const linkEdital = rec.edital ? pb.files.getURL(rec, rec.edital) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link to="/planos" className="no-print mb-4 inline-flex min-h-11 items-center gap-1 font-bold text-ink underline">
        <span aria-hidden="true">←</span> Meus planos
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-bold text-ink-soft">Seu plano de estudos</p>
          <h1 className="text-3xl font-extrabold sm:text-5xl">
            <span className="marker">{rec.titulo}</span>
          </h1>
          {rec.cargo && <p className="mt-2 text-lg font-bold">Cargo: {rec.cargo}</p>}
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <button type="button" className="btn btn-sm btn-light" onClick={baixarAgenda}>
            <CalendarPlus className="h-4 w-4" /> Baixar agenda
          </button>
          <button type="button" className="btn btn-sm btn-light" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Imprimir
          </button>
          <button type="button" className="btn btn-sm btn-light" onClick={copiarLink}>
            <Copy className="h-4 w-4" /> {copiado ? "Link copiado!" : "Copiar link do plano"}
          </button>
          {linkEdital && (
            <a className="btn btn-sm btn-light" href={linkEdital} target="_blank" rel="noopener noreferrer">
              <FileText className="h-4 w-4" /> Ver edital anexado
              <span className="sr-only">(abre em nova aba)</span>
            </a>
          )}
        </div>
      </header>
      <p className="mt-3 max-w-3xl text-ink-soft">
        Guarde o link deste plano: é com ele que você volta aqui e continua de onde parou.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Estatistica rotulo="Progresso" valor={`${pct}%`} destaque />
        <Estatistica rotulo="Tópicos concluídos" valor={`${feitosTopicos} de ${totalTopicos}`} />
        <Estatistica rotulo="Estudo restante" valor={fmtMin(pendMin)} />
        <Estatistica
          rotulo={diasProva !== null && diasProva >= 0 ? "Dias até a prova" : "Conclusão prevista"}
          valor={diasProva !== null && diasProva >= 0 ? `${diasProva}` : crono.fim ? fmtDataCurta(crono.fim) : "—"}
        />
      </div>
      <div className="mt-3 h-4 overflow-hidden rounded-full border-2 border-ink bg-card" aria-hidden="true">
        <div className="h-full bg-green transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>

      {pct === 100 && totalTopicos > 0 && (
        <p className="mt-4 inline-block -rotate-2 rounded-lg border-4 border-green px-4 py-2 font-display text-2xl font-extrabold text-green">
          Plano concluído! Agora é só revisar e fazer simulados.
        </p>
      )}

      {crono.alerta?.tipo === "curto" && (
        <p role="status" className="mt-4 rounded-xl border-2 border-red bg-card p-3 font-bold text-red">
          Neste ritmo o plano termina depois da prova. Para fechar tudo a tempo, estude cerca de{" "}
          {String(crono.alerta.horasNecessarias).replace(".", ",")}h por dia (aba Ritmo).
        </p>
      )}
      {crono.alerta?.tipo === "ok" && (
        <p role="status" className="mt-4 rounded-xl border-2 border-green bg-green-soft p-3 font-bold">
          Seu ritmo atual fecha o plano com {crono.alerta.folga} dias de folga antes da prova.
        </p>
      )}
      {atrasadas > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border-2 border-ink bg-marker p-3">
          <p className="font-bold">
            Você tem {atrasadas} {atrasadas === 1 ? "sessão atrasada" : "sessões atrasadas"}.
          </p>
          <button type="button" className="btn btn-sm btn-light" onClick={replanejar}>
            <Refresh className="h-4 w-4" /> Replanejar a partir de hoje
          </button>
        </div>
      )}

      {diaFoco && (
        <section aria-labelledby="foco-titulo" className="no-print mt-6 rounded-2xl border-2 border-ink bg-marker p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="foco-titulo" className="min-w-0 flex-1 text-2xl font-extrabold">
              {diaFoco.iso === hoje ? "Seu foco de hoje" : "Próximo dia de estudo"}
              <span className="ml-2 text-lg font-semibold capitalize">· {fmtDia(diaFoco.iso)}</span>
            </h2>
            <button type="button" className="btn btn-sm" onClick={irParaHoje}>
              <Target className="h-4 w-4" /> Abrir no cronograma
            </button>
          </div>
          <ul className="mt-3 grid gap-2">
            {diaFoco.sessoes.map((s) => (
              <li key={s.id} className={`flex items-start gap-3 rounded-xl border-2 border-ink p-3 ${prog[s.id] ? "bg-green-soft" : "bg-card"}`}>
                <input id={`foco-${s.id}`} type="checkbox" className="check mt-0.5" checked={!!prog[s.id]} onChange={() => alternar(s.id)} />
                <label htmlFor={`foco-${s.id}`} className={`min-w-0 flex-1 cursor-pointer font-bold leading-snug ${prog[s.id] ? "line-through decoration-2" : ""}`}>
                  {s.titulo}
                  <span className="block text-sm font-semibold text-ink-soft">
                    {s.disciplina} · {fmtMin(s.min)}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Tabs.Root value={aba} onValueChange={setAba} className="mt-8">
        <Tabs.List className="no-print flex flex-wrap gap-2" aria-label="Seções do plano">
          {[
            ["cronograma", "Cronograma"],
            ["materias", "Matérias"],
            ["simulado", "Simulado do edital"],
            ["reforco", "Treino de reforço"],
            ["desempenho", "Exercícios e desempenho"],
            ["ritmo", "Ritmo"],
          ].map(([v, nome]) => (
            <Tabs.Trigger
              key={v}
              value={v}
              className="min-h-11 cursor-pointer rounded-lg border-2 border-ink bg-card px-4 font-bold data-[state=active]:bg-ink data-[state=active]:text-paper"
            >
              {nome}
            </Tabs.Trigger>
          ))}
          <span role="status" className="ml-auto self-center text-sm font-bold text-ink-soft">
            {status === "salvando" && "Salvando…"}
            {status === "salvo" && "Progresso salvo"}
            {status === "erro" && "Não consegui salvar agora. Tente de novo."}
          </span>
        </Tabs.List>

        <Tabs.Content value="cronograma" className="mt-6">
          <div className="mb-4 flex flex-wrap items-center gap-4">
            <button type="button" className="btn btn-sm" onClick={irParaHoje}>
              <Target className="h-4 w-4" /> Ir para hoje
            </button>
            <label className="flex cursor-pointer items-center gap-2 font-bold">
              <input type="checkbox" className="check" checked={soPendentes} onChange={(e) => setSoPendentes(e.target.checked)} />
              Mostrar só o que falta
            </label>
          </div>
          {semanas.length === 0 && <p className="card p-4 font-bold">Nenhum tópico no plano ainda. Use a aba Matérias para conferir o conteúdo.</p>}
          <div className="grid gap-8">
            {semanas.map(([inicio, dias], i) => {
              const visiveis = soPendentes ? dias.filter((d) => d.sessoes.some((s) => !prog[s.id])) : dias;
              if (!visiveis.length) return null;
              return (
                <section key={inicio}>
                  <h2 className="mb-3 border-b-2 border-ink pb-1 text-2xl font-extrabold">
                    Semana {i + 1} <span className="text-lg font-semibold text-ink-soft">· a partir de {fmtDataCurta(inicio)}</span>
                  </h2>
                  <div className="grid gap-4">
                    {visiveis.map((d) => {
                      const minutos = d.sessoes.reduce((s, x) => s + x.min, 0);
                      const sessoes = soPendentes ? d.sessoes.filter((s) => !prog[s.id]) : d.sessoes;
                      const atrasado = d.iso < hoje && d.sessoes.some((s) => !prog[s.id]);
                      return (
                        <article
                          key={d.iso}
                          id={`dia-${d.iso}`}
                          className={`card scroll-mt-24 p-3 sm:p-4 ${d.iso === hoje ? "outline outline-4 outline-marker" : ""}`}
                        >
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <h3 className="text-xl font-extrabold capitalize">{fmtDia(d.iso)}</h3>
                            {d.iso === hoje && <span className="chip bg-marker">Hoje</span>}
                            {atrasado && <span className="chip border-red text-red">Atrasado</span>}
                            <span className="chip ml-auto">{fmtMin(minutos)}</span>
                          </div>
                          <ul className="grid gap-2">
                            {sessoes.map((s) => (
                              <Sessao
                                key={s.id}
                                s={s}
                                feito={!!prog[s.id]}
                                alternar={alternar}
                                topico={s.tipo === "aula" ? disciplinas[s.di]?.topicos[s.ti] : null}
                                aulas={aulas}
                                exercicios={exercicios}
                                banca={banca}
                                acoes={acoes}
                              />
                            ))}
                          </ul>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </Tabs.Content>

        <Tabs.Content value="materias" className="mt-6">
          <div className="grid gap-4">
            {disciplinas.map((d, di) => {
              const feitos = d.topicos.filter((_, ti) => prog[`${di}-${ti}`]).length;
              const p = d.topicos.length ? Math.round((feitos / d.topicos.length) * 100) : 0;
              return (
                <details key={`${d.nome}-${di}`} className="card group" open={di === 0}>
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
                    <h2 className="min-w-0 flex-1 text-xl font-extrabold sm:text-2xl">{d.nome}</h2>
                    <span className="chip">
                      {feitos} de {d.topicos.length} · {p}%
                    </span>
                    <span className="text-sm font-bold text-ink-soft group-open:hidden">abrir</span>
                    <span className="hidden text-sm font-bold text-ink-soft group-open:inline">fechar</span>
                  </summary>
                  <div className="border-t-2 border-ink p-4">
                    <div className="mb-4 h-3 overflow-hidden rounded-full border-2 border-ink bg-paper" aria-hidden="true">
                      <div className="h-full bg-green" style={{ width: `${p}%` }} />
                    </div>
                    <h3 className="mb-2 font-sans text-sm font-extrabold uppercase tracking-wide text-ink-soft">Fontes gratuitas para a matéria toda</h3>
                    <ul className="mb-5 flex flex-wrap gap-2">
                      {fontesDaMateria(d.nome).map((f) => (
                        <li key={f.nome}>
                          <a
                            href={f.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border-2 border-ink bg-paper px-3 py-1 text-sm font-bold text-ink no-underline hover:bg-marker"
                          >
                            {f.nome} <External className="h-4 w-4" />
                            <span className="sr-only">(abre em nova aba)</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                    <ul className="grid gap-2">
                      {d.topicos.map((t, ti) => {
                        const id = `${di}-${ti}`;
                        return (
                          <Sessao
                            key={id}
                            s={{ id: `m-${id}`, tipo: "aula", titulo: t.titulo, disciplina: d.nome, min: t.min || 60 }}
                            feito={!!prog[id]}
                            alternar={() => alternar(id)}
                            topico={t}
                            aulas={aulas}
                            exercicios={exercicios}
                            banca={banca}
                            acoes={acoes}
                          />
                        );
                      })}
                    </ul>
                  </div>
                </details>
              );
            })}
          </div>
        </Tabs.Content>

        <Tabs.Content value="simulado" className="mt-6">
          <Simulado disciplinas={disciplinas} titulo={rec.titulo} banca={banca} sim={exercicios._sim} aoResponder={responderSim} aoRefazer={refazerSim} />
        </Tabs.Content>

        <Tabs.Content value="reforco" className="mt-6">
          <Reforco disciplinas={disciplinas} exercicios={exercicios} prog={prog} treino={exercicios._ref} aoIniciar={iniciarRef} aoResponder={responderRef} />
        </Tabs.Content>

        <Tabs.Content value="desempenho" className="mt-6">
          <Desempenho disciplinas={disciplinas} prog={prog} exercicios={exercicios} aulas={aulas} banca={banca} />
        </Tabs.Content>

        <Tabs.Content value="ritmo" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
            <div className="card p-4 sm:p-6">
              <h2 className="mb-4 text-2xl font-extrabold">Ajuste o seu ritmo</h2>
              <RitmoForm cfg={cfg} onChange={alterarCfg} idPrefix="plano" />
              <p className="mt-4 text-sm text-ink-soft">O cronograma é refeito na hora e o que você já concluiu continua marcado.</p>
            </div>
            <div className="grid content-start gap-4">
              <div className="card p-4">
                <h2 className="text-xl font-extrabold">Ficou para trás?</h2>
                <p className="mt-1 text-ink-soft">Redistribua só o que falta, começando hoje.</p>
                <button type="button" className="btn btn-sm mt-3" onClick={replanejar}>
                  <Refresh className="h-4 w-4" /> Replanejar a partir de hoje
                </button>
              </div>
              <div className="card p-4">
                <h2 className="text-xl font-extrabold">Excluir este plano</h2>
                <p className="mt-1 text-ink-soft">Apaga o plano e o edital anexado. Não dá para desfazer.</p>
                {confirmaExcluir ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className="btn btn-sm" onClick={excluir}>
                      <Trash className="h-4 w-4" /> Sim, excluir
                    </button>
                    <button type="button" className="btn btn-sm btn-light" onClick={() => setConfirmaExcluir(false)}>
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button type="button" className="btn btn-sm btn-light mt-3" onClick={() => setConfirmaExcluir(true)}>
                    <Trash className="h-4 w-4" /> Excluir plano
                  </button>
                )}
              </div>
            </div>
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}

export default function Plano() {
  const { id } = useParams();
  const [rec, setRec] = useState(null);
  const [estado, setEstado] = useState("carregando");

  useEffect(() => {
    const controle = new AbortController();
    setEstado("carregando");
    pb.collection("planos")
      .getOne(id, { signal: controle.signal, requestKey: null })
      .then((r) => {
        setRec(r);
        setEstado("ok");
      })
      .catch((e) => {
        if ((e?.isAbort || e?.name === "AbortError") && controle.signal.aborted) return;
        setEstado(e?.status === 404 ? "naoachou" : "erro");
      });
    return () => controle.abort();
  }, [id]);

  if (estado === "ok" && rec) return <PlanoView key={rec.id} rec={rec} />;

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      {estado === "carregando" && (
        <p role="status" className="font-display text-3xl font-extrabold">
          Abrindo o seu plano…
        </p>
      )}
      {estado === "naoachou" && (
        <>
          <h1 className="text-4xl font-extrabold">Plano não encontrado</h1>
          <p className="mt-3 text-lg text-ink-soft">Confira se o link está completo ou crie um novo plano a partir do seu edital.</p>
          <Link to="/novo" className="btn mt-6">
            Criar um plano
          </Link>
        </>
      )}
      {estado === "erro" && (
        <>
          <h1 className="text-4xl font-extrabold">Não consegui abrir agora</h1>
          <p className="mt-3 text-lg text-ink-soft">Tente recarregar a página em instantes.</p>
        </>
      )}
    </div>
  );
}
