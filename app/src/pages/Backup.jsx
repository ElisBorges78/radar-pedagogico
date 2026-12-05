import { useState } from "react";
import Trash2 from "icon:trash-2";
import HardDriveDownload from "icon:hard-drive-download";
import Download from "icon:download";
import { pb } from "../lib/pb";
import { useDados } from "../lib/dados.jsx";
import { Aviso, Cabecalho, Carregando, Modal } from "../components/ui.jsx";
import { fmtDataHora, fmtNum, hojeISO } from "../lib/utils";

const baixar = (nome, conteudo, tipo) => {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const celula = (v) => {
  if (v === null || v === undefined) return "";
  const t = Array.isArray(v) ? v.join(" | ") : typeof v === "object" ? JSON.stringify(v) : String(v);
  return `"${t.replace(/"/g, '""')}"`;
};

const paraCsv = (linhas) => {
  if (!linhas.length) return "";
  const cols = Object.keys(linhas[0]).filter((c) => c !== "collectionId" && c !== "collectionName" && c !== "expand");
  return [cols.join(";"), ...linhas.map((l) => cols.map((c) => celula(l[c])).join(";"))].join("\n");
};

export default function Backup() {
  const { carregando, erro, veiculos, revisoes, pecas, solicitacoes, recarregar, ultimoBackup } = useDados();
  const [msg, setMsg] = useState(null);
  const [limpar, setLimpar] = useState(false);
  const [palavra, setPalavra] = useState("");
  const [apagando, setApagando] = useState(false);
  const [erroLimpar, setErroLimpar] = useState("");

  if (carregando) return <Carregando />;

  const tabelas = [
    { arq: "veiculos", rotulo: "Veículos", linhas: veiculos },
    { arq: "revisoes", rotulo: "Revisões", linhas: revisoes },
    { arq: "pecas-estoque", rotulo: "Peças e estoque", linhas: pecas },
    { arq: "pedidos-de-compra", rotulo: "Pedidos de compra", linhas: solicitacoes },
  ];

  const completo = async () => {
    await recarregar();
    pb.collection("backups").create({ observacao: "cópia completa" }, { requestKey: null }).then(recarregar).catch(() => {});
    const copia = { gerado_em: new Date().toISOString(), sistema: "Revisa", veiculos, revisoes, pecas, pedidos_de_compra: solicitacoes };
    baixar(`revisa-backup-${hojeISO()}.json`, JSON.stringify(copia, null, 2), "application/json");
    setMsg("Cópia completa baixada. Guarde o arquivo no seu HD ou pen drive.");
  };

  const planilha = (t) => {
    baixar(`revisa-${t.arq}-${hojeISO()}.csv`, "\ufeff" + paraCsv(t.linhas), "text/csv;charset=utf-8");
    setMsg(`Planilha de ${t.rotulo.toLowerCase()} baixada. Abre direto no Excel.`);
  };

  const apagarTudo = async () => {
    setApagando(true);
    setErroLimpar("");
    try {
      for (const nome of ["pecas_trocadas", "movimentacoes", "revisoes", "solicitacoes_compra", "pecas", "veiculos"]) {
        const lista = await pb.collection(nome).getFullList({ fields: "id", requestKey: null });
        for (const r of lista) await pb.collection(nome).delete(r.id, { requestKey: null });
      }
      await recarregar();
      setLimpar(false);
      setPalavra("");
      setMsg("Pronto: os dados de exemplo foram apagados. O sistema está vazio e pronto para você cadastrar os seus veículos e peças.");
    } catch {
      setErroLimpar("Não foi possível apagar tudo agora. Verifique a internet e tente de novo.");
    }
    setApagando(false);
  };

  return (
    <>
      <Cabecalho titulo="Cópia de segurança" sub="Baixe seus dados e guarde no seu HD, pen drive ou computador." />
      {erro && <Aviso tipo="erro">Não foi possível carregar os dados agora. Verifique a internet e tente de novo.</Aviso>}
      {msg && <Aviso tipo="ok">{msg}</Aviso>}
      <p className="mt-2 font-semibold">
        {ultimoBackup ? `Última cópia completa: ${fmtDataHora(ultimoBackup)}` : "Você ainda não baixou nenhuma cópia completa."}
      </p>

      <section className="card-strong mt-4 flex flex-col gap-3 p-5">
        <div className="flex items-center gap-3">
          <HardDriveDownload className="h-7 w-7" aria-hidden="true" />
          <h2 className="h-display text-2xl">Cópia completa</h2>
        </div>
        <p className="text-steel">Um único arquivo com veículos, revisões, peças, estoque e pedidos de compra. Ideal para guardar uma cópia periódica.</p>
        <button type="button" className="btn btn-primary self-start" onClick={completo}>
          <Download className="h-5 w-5" aria-hidden="true" /> Baixar cópia completa
        </button>
      </section>

      <section className="mt-4 grid gap-3 sm:grid-cols-2">
        {tabelas.map((t) => (
          <div key={t.arq} className="card flex items-center justify-between gap-3 p-4">
            <div>
              <h3 className="font-semibold">{t.rotulo}</h3>
              <p className="text-sm text-steel">{fmtNum(t.linhas.length)} registros</p>
            </div>
            <button type="button" className="btn" onClick={() => planilha(t)} disabled={!t.linhas.length}>
              <Download className="h-5 w-5" aria-hidden="true" /> Planilha
            </button>
          </div>
        ))}
      </section>
      <section className="card mt-6 flex flex-col gap-3 p-5" aria-labelledby="t-limpar">
        <div className="flex items-center gap-3">
          <Trash2 className="h-6 w-6" aria-hidden="true" />
          <h2 id="t-limpar" className="h-display text-2xl">Apagar dados de exemplo</h2>
        </div>
        <p className="text-steel">Remove todos os veículos, revisões, peças, movimentações de estoque e pedidos de compra, para você começar do zero com os seus dados. Atenção: apaga também o que você mesmo cadastrou.</p>
        <button type="button" className="btn btn-danger self-start" onClick={() => setLimpar(true)}>
          <Trash2 className="h-5 w-5" aria-hidden="true" /> Apagar tudo
        </button>
      </section>
      <Modal aberto={limpar} onClose={() => !apagando && setLimpar(false)} titulo="Apagar todos os dados?">
        <div className="flex flex-col gap-4">
          <p>Isso apaga todos os veículos, revisões, peças, estoque e pedidos de compra, com as fotos. Não dá para desfazer. Se tiver algo importante, baixe a cópia completa antes.</p>
          {erroLimpar && <Aviso tipo="erro">{erroLimpar}</Aviso>}
          <div>
            <label htmlFor="confirma-apagar" className="mb-1 block font-semibold">Digite APAGAR para confirmar</label>
            <input id="confirma-apagar" className="input" value={palavra} onChange={(e) => setPalavra(e.target.value)} autoComplete="off" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-danger" disabled={palavra.trim().toUpperCase() !== "APAGAR" || apagando} onClick={apagarTudo}>
              {apagando ? "Apagando..." : "Apagar tudo"}
            </button>
            <button type="button" className="btn" disabled={apagando} onClick={() => setLimpar(false)}>Cancelar</button>
          </div>
        </div>
      </Modal>
      <p className="mt-4 text-sm text-steel">As fotos continuam guardadas no sistema; a cópia traz os dados e os nomes dos arquivos de foto.</p>
    </>
  );
}
