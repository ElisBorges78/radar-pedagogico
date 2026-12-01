import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { pb } from "./pb.js";
import { chaveNome, chaveOrdenada, mesclarCriterios, resolverInicios, mesclarDados, normalizarTurma, definirValor, registrarExtras } from "./domain.js";
import { valoresDoBloco } from "./pdfParse.js";

const Ctx = createContext(null);
export const useRadar = () => useContext(Ctx);

const OPC = { requestKey: null };

async function emLotes(lista, tamanho, fn) {
  for (let i = 0; i < lista.length; i += tamanho) {
    await Promise.all(lista.slice(i, i + tamanho).map(fn));
  }
}

function acharAluno(indice, nome) {
  const k = chaveNome(nome);
  if (indice.exato.has(k)) return indice.exato.get(k);
  const ko = chaveOrdenada(nome);
  if (indice.ordenado.has(ko)) return indice.ordenado.get(ko);
  const toks = k.split(" ").filter((t) => t.length > 1);
  if (toks.length >= 2) {
    const cands = indice.lista.filter((a) => {
      const at = chaveNome(a.nome).split(" ");
      const [curto, longo] = toks.length <= at.length ? [toks, at] : [at, toks];
      return curto.length >= 2 && curto.every((t) => longo.includes(t));
    });
    if (cands.length === 1) return cands[0];
  }
  return null;
}

function montarIndice(alunos) {
  const exato = new Map();
  const ordenado = new Map();
  for (const a of alunos) {
    exato.set(chaveNome(a.nome), a);
    ordenado.set(chaveOrdenada(a.nome), a);
  }
  return { exato, ordenado, lista: alunos };
}

export function RadarProvider({ children }) {
  const [alunos, setAlunos] = useState([]);
  const [criteriosBase, setCriterios] = useState(mesclarCriterios());
  const [criterioId, setCriterioId] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [avisoUnificacao, setAvisoUnificacao] = useState(0);
  // Cadastra os componentes extras antes de qualquer cálculo que dependa da lista de componentes.
  useMemo(() => registrarExtras(criteriosBase.extras), [criteriosBase.extras]);
  const criterios = useMemo(() => resolverInicios(alunos, criteriosBase), [alunos, criteriosBase]);
  const alunosRef = useRef([]);
  alunosRef.current = alunos;

  const carregar = useCallback(async () => {
    const lista = await pb.collection("alunos").getFullList({ sort: "nome", batch: 500, ...OPC });
    return lista.map((r) => ({ id: r.id, turma: r.turma, nome: r.nome, chave: r.chave, dados: r.dados && typeof r.dados === "object" ? r.dados : {} }));
  }, []);

  // Junta registros repetidos da mesma turma e leva turmas escritas de outras formas para o código oficial.
  const unificar = useCallback(async (lista) => {
    const grupos = new Map();
    const ajustes = [];
    for (const a of lista) {
      const cod = normalizarTurma(a.turma) || a.turma;
      const k = `${cod}|${chaveOrdenada(a.nome)}`;
      if (!grupos.has(k)) grupos.set(k, []);
      grupos.get(k).push({ ...a, turma: cod });
    }
    let unidos = 0;
    for (const grupo of grupos.values()) {
      const [base, ...extras] = grupo;
      const original = lista.find((x) => x.id === base.id);
      let dados = base.dados;
      for (const e of extras) dados = mesclarDados(dados, e.dados);
      if (extras.length || original.turma !== base.turma) {
        ajustes.push({ base, dados, extras });
        unidos += extras.length;
      }
    }
    if (!ajustes.length) return { unidos: 0, mudou: false };
    await emLotes(ajustes, 4, async ({ base, dados, extras }) => {
      await pb.collection("alunos").update(base.id, { turma: base.turma, dados, chave: chaveOrdenada(base.nome) }, OPC);
      for (const e of extras) await pb.collection("alunos").delete(e.id, OPC);
    });
    return { unidos, mudou: true };
  }, []);

  const recarregar = useCallback(async () => {
    let lista = await carregar();
    const r = await unificar(lista);
    if (r.mudou) {
      lista = await carregar();
      if (r.unidos) setAvisoUnificacao((v) => v + r.unidos);
    }
    setAlunos(lista);
    return lista;
  }, [carregar, unificar]);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const regs = await pb.collection("criterios").getFullList({ ...OPC });
        if (!vivo) return;
        if (regs.length) {
          setCriterioId(regs[0].id);
          setCriterios(mesclarCriterios(regs[0].valores));
        } else {
          const novo = await pb.collection("criterios").create({ valores: mesclarCriterios() }, OPC);
          if (vivo) setCriterioId(novo.id);
        }
        await recarregar();
      } catch (e) {
        if (vivo) setErro("Não foi possível carregar os dados agora. Tente atualizar a página.");
      } finally {
        if (vivo) setCarregando(false);
      }
    })();
    return () => {
      vivo = false;
    };
  }, [recarregar]);

  const salvarCriterios = useCallback(
    async (v) => {
      const mesclado = mesclarCriterios(v);
      setCriterios(mesclado);
      if (criterioId) await pb.collection("criterios").update(criterioId, { valores: mesclado }, OPC);
      else {
        const novo = await pb.collection("criterios").create({ valores: mesclado }, OPC);
        setCriterioId(novo.id);
      }
    },
    [criterioId],
  );

  const adicionarAluno = useCallback(async (turma, nome) => {
    const limpo = nome.trim().replace(/\s+/g, " ");
    const ja = alunosRef.current.find((a) => a.turma === turma && chaveOrdenada(a.nome) === chaveOrdenada(limpo));
    if (ja) return { duplicado: true, aluno: ja };
    const r = await pb.collection("alunos").create({ turma, nome: limpo, chave: chaveOrdenada(limpo), dados: {} }, OPC);
    const novo = { id: r.id, turma, nome: limpo, chave: r.chave, dados: {} };
    setAlunos((l) => [...l, novo].sort((a, b) => a.nome.localeCompare(b.nome)));
    return { duplicado: false, aluno: novo };
  }, []);

  const salvarDados = useCallback(async (id, dados) => {
    setAlunos((l) => l.map((a) => (a.id === id ? { ...a, dados } : a)));
    await pb.collection("alunos").update(id, { dados }, OPC);
  }, []);

  const removerAluno = useCallback(async (id) => {
    await pb.collection("alunos").delete(id, OPC);
    setAlunos((l) => l.filter((a) => a.id !== id));
  }, []);

  const removerTurma = useCallback(async (turma) => {
    const alvo = alunosRef.current.filter((a) => a.turma === turma);
    await emLotes(alvo, 5, (a) => pb.collection("alunos").delete(a.id, OPC));
    setAlunos((l) => l.filter((a) => a.turma !== turma));
  }, []);

  // Apaga todos os alunos (notas e frequências vão junto).
  const limparAlunos = useCallback(async () => {
    const alvo = [...alunosRef.current];
    await emLotes(alvo, 5, (a) => pb.collection("alunos").delete(a.id, OPC));
    setAlunos([]);
  }, []);

  // Recoloca alunos guardados (usado ao reabrir um semestre): junta com quem já existe na mesma turma.
  const restaurarAlunos = useCallback(
    async (lista) => {
      const atuais = new Map(alunosRef.current.map((a) => [`${a.turma}|${chaveOrdenada(a.nome)}`, a]));
      await emLotes(lista, 5, async (x) => {
        const ja = atuais.get(`${x.turma}|${chaveOrdenada(x.nome)}`);
        if (ja) await pb.collection("alunos").update(ja.id, { dados: x.dados || {} }, OPC);
        else await pb.collection("alunos").create({ turma: x.turma, nome: x.nome, chave: chaveOrdenada(x.nome), dados: x.dados || {} }, OPC);
      });
      await recarregar();
    },
    [recarregar],
  );

  // Grava as leituras conferidas, direcionando cada uma para a turma e o componente corretos.
  const importarBlocos = useCallback(
    async (blocos, aoProgredir) => {
      const base = alunosRef.current.map((a) => ({ ...a, dados: JSON.parse(JSON.stringify(a.dados || {})) }));
      const porTurma = new Map();
      const indiceTurma = (t) => {
        if (!porTurma.has(t)) porTurma.set(t, montarIndice(base.filter((a) => a.turma === t)));
        return porTurma.get(t);
      };
      const novos = [];
      const alterados = new Set();
      let atualizados = 0;
      for (const b of blocos) {
        const comps = b.comp === "ambos" ? ["robotica", "ia"].filter((k) => k) : [b.comp];
        for (const item of valoresDoBloco(b)) {
          const idx = indiceTurma(b.turma);
          let aluno = acharAluno(idx, item.nome);
          if (!aluno) {
            aluno = { id: null, tmp: Symbol(), turma: b.turma, nome: item.nome, dados: {} };
            base.push(aluno);
            novos.push(aluno);
            idx.exato.set(chaveNome(item.nome), aluno);
            idx.ordenado.set(chaveOrdenada(item.nome), aluno);
            idx.lista.push(aluno);
          }
          for (const comp of comps) {
            if (!comp) continue;
            for (const v of item.valores) definirValor(aluno.dados, comp, v.tipo, v.periodo, v.valor);
          }
          alterados.add(aluno);
          atualizados++;
        }
      }
      const lista = [...alterados];
      let feitos = 0;
      await emLotes(lista, 5, async (a) => {
        if (a.id) await pb.collection("alunos").update(a.id, { dados: a.dados }, OPC);
        else await pb.collection("alunos").create({ turma: a.turma, nome: a.nome, chave: chaveOrdenada(a.nome), dados: a.dados }, OPC);
        feitos++;
        aoProgredir?.(feitos, lista.length);
      });
      await recarregar();
      return { alunos: lista.length, novos: novos.length, valores: atualizados };
    },
    [recarregar],
  );

  const valor = useMemo(
    () => ({ alunos, criterios, criteriosBase, carregando, erro, avisoUnificacao, recarregar, salvarCriterios, adicionarAluno, salvarDados, removerAluno, removerTurma, limparAlunos, restaurarAlunos, importarBlocos }),
    [alunos, criterios, criteriosBase, carregando, erro, avisoUnificacao, recarregar, salvarCriterios, adicionarAluno, salvarDados, removerAluno, removerTurma, limparAlunos, restaurarAlunos, importarBlocos],
  );
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
