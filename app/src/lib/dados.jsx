import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { pb } from "./pb";
import { nivelEstoque, statusRevisao } from "./utils";

const Ctx = createContext(null);

const vazio = { veiculos: [], revisoes: [], pecas: [], solicitacoes: [], ultimoBackup: null };

export function DadosProvider({ children }) {
  const [dados, setDados] = useState(vazio);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [versao, setVersao] = useState(0);

  const carregar = useCallback(async (signal) => {
    const o = { signal, requestKey: null };
    try {
      const [veiculos, revisoes, pecas, solicitacoes, backups] = await Promise.all([
        pb.collection("veiculos").getFullList({ sort: "placa", ...o }),
        pb.collection("revisoes").getFullList({ sort: "-data,-created", ...o }),
        pb.collection("pecas").getFullList({ sort: "nome", ...o }),
        pb.collection("solicitacoes_compra").getFullList({ sort: "-created", ...o }),
        pb.collection("backups").getList(1, 1, { sort: "-created", ...o }).catch(() => ({ items: [] })),
      ]);
      setDados({ veiculos, revisoes, pecas, solicitacoes, ultimoBackup: backups.items[0]?.created || null });
      setErro(false);
      setVersao((v) => v + 1);
    } catch (e) {
      if (e?.isAbort || e?.name === "AbortError") return;
      setErro(true);
    } finally {
      if (!signal?.aborted) setCarregando(false);
    }
  }, []);

  useEffect(() => {
    const c = new AbortController();
    carregar(c.signal);
    return () => c.abort();
  }, [carregar]);

  const recarregar = useCallback(() => carregar(undefined), [carregar]);

  const derivados = useMemo(() => {
    const ultimaPorVeiculo = new Map();
    for (const r of dados.revisoes) {
      if (!ultimaPorVeiculo.has(r.veiculo)) ultimaPorVeiculo.set(r.veiculo, r);
    }
    const veiculosInfo = dados.veiculos
      .map((v) => {
        const ultima = ultimaPorVeiculo.get(v.id) || null;
        return { ...v, ultima, status: statusRevisao(v, ultima) };
      })
      .sort((a, b) => a.status.ordem - b.status.ordem || a.status.dias - b.status.dias);
    const alertas = veiculosInfo.filter((v) => v.status.nivel === "atrasada" || v.status.nivel === "proxima");
    const pecasBaixas = dados.pecas.filter((p) => nivelEstoque(p) !== "ok");
    const solicitacoesAbertas = dados.solicitacoes.filter((s) => s.status === "aberta");
    return { veiculosInfo, alertas, pecasBaixas, solicitacoesAbertas };
  }, [dados]);

  const valor = { ...dados, ...derivados, carregando, erro, versao, recarregar };
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useDados() {
  return useContext(Ctx);
}
