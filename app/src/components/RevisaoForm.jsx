import { useState } from "react";
import Plus from "icon:plus";
import Trash from "icon:trash-2";
import { pb } from "../lib/pb";
import { darBaixa } from "../lib/estoque";
import { useDados } from "../lib/dados.jsx";
import { addMeses, fmtNum, hojeISO, toPbDate } from "../lib/utils";
import { Aviso, Campo, CampoFotos } from "./ui.jsx";

const OUTRA = "__outra";
const opt = { requestKey: null };
const num = (v) => (v === "" || v == null ? 0 : Number(v));

export default function RevisaoForm({ veiculo, onSalvo, onCancelar }) {
  const { pecas } = useDados();
  const hoje = hojeISO();
  const [f, setF] = useState({
    data: hoje,
    km: veiculo.km_atual || "",
    tipo_servico: "Preventiva",
    descricao: "",
    mecanico: "",
    custo: "",
    proxima_data: addMeses(hoje, veiculo.intervalo_meses),
    proxima_km: veiculo.intervalo_km ? (veiculo.km_atual || 0) + veiculo.intervalo_km : "",
  });
  const [manual, setManual] = useState(false);
  const [itens, setItens] = useState([{ peca: "", nome: "", qtd: 1 }]);
  const [fotos, setFotos] = useState([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const sugerir = (novo) => {
    if (manual) return novo;
    return {
      ...novo,
      proxima_data: novo.data ? addMeses(novo.data, veiculo.intervalo_meses) : "",
      proxima_km: veiculo.intervalo_km && novo.km !== "" ? Number(novo.km) + veiculo.intervalo_km : "",
    };
  };
  const set = (k) => (e) => setF((s) => sugerir({ ...s, [k]: e.target.value }));
  const setManualCampo = (k) => (e) => {
    setManual(true);
    setF((s) => ({ ...s, [k]: e.target.value }));
  };

  const setItem = (i, campo, valor) =>
    setItens((l) => l.map((it, idx) => (idx === i ? { ...it, [campo]: valor } : it)));

  const enviar = async (e) => {
    e.preventDefault();
    setErro("");

    const validos = itens
      .map((it) => ({ ...it, qtd: num(it.qtd) }))
      .filter((it) => it.qtd > 0 && (it.peca && it.peca !== OUTRA ? true : it.nome.trim()));

    const porPeca = new Map();
    for (const it of validos) {
      if (it.peca && it.peca !== OUTRA) porPeca.set(it.peca, (porPeca.get(it.peca) || 0) + it.qtd);
    }
    for (const [id, q] of porPeca) {
      const p = pecas.find((x) => x.id === id);
      if (p && q > (p.quantidade || 0)) {
        setErro(`Não há ${p.nome} suficiente no estoque: restam ${fmtNum(p.quantidade)} e você informou ${fmtNum(q)}.`);
        return;
      }
    }

    setSalvando(true);
    try {
      const dadosRev = {
          veiculo: veiculo.id,
          data: toPbDate(f.data),
          km: num(f.km),
          tipo_servico: f.tipo_servico,
          descricao: f.descricao,
          mecanico: f.mecanico,
          custo: num(f.custo),
          proxima_data: f.proxima_data ? toPbDate(f.proxima_data) : "",
          proxima_km: num(f.proxima_km),
        };
      let corpoRev = dadosRev;
      if (fotos.length) {
        corpoRev = new FormData();
        Object.entries(dadosRev).forEach(([k, v]) => corpoRev.append(k, v ?? ""));
        fotos.forEach((a) => corpoRev.append("fotos", a));
      }
      const rev = await pb.collection("revisoes").create(corpoRev, opt);
      for (const it of validos) {
        const estoque = it.peca && it.peca !== OUTRA ? pecas.find((x) => x.id === it.peca) : null;
        await pb.collection("pecas_trocadas").create(
          { revisao: rev.id, peca: estoque ? estoque.id : "", nome: estoque ? estoque.nome : it.nome.trim(), quantidade: it.qtd },
          opt,
        );
      }
      const baixos = [];
      for (const [id, q] of porPeca) {
        const r = await darBaixa(id, q, `Revisão ${veiculo.placa}`);
        if (r.baixo) baixos.push(r.peca);
      }
      if (num(f.km) > (veiculo.km_atual || 0)) {
        await pb.collection("veiculos").update(veiculo.id, { km_atual: num(f.km) }, opt);
      }
      onSalvo({ baixos, pecasUsadas: validos.length });
    } catch (err) {
      setErro(err?.message?.startsWith("Não há") ? err.message : typeof navigator !== "undefined" && !navigator.onLine ? "Sem internet no momento. Seus dados continuam preenchidos aqui; quando a conexão voltar, toque em Salvar de novo." : "Não foi possível salvar a revisão. Tente de novo.");
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="grid gap-4 sm:grid-cols-2">
      <Campo id="r-data" label="Data da revisão">
        <input id="r-data" type="date" required className="input" value={f.data} onChange={set("data")} />
      </Campo>
      <Campo id="r-km" label="Quilometragem na revisão (km)">
        <input id="r-km" type="number" inputMode="numeric" min="0" required className="input" value={f.km} onChange={set("km")} />
      </Campo>
      <Campo id="r-tipo" label="Tipo de serviço">
        <select id="r-tipo" className="input" value={f.tipo_servico} onChange={set("tipo_servico")}>
          {["Preventiva", "Corretiva", "Troca de óleo", "Pneus e freios", "Inspeção"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Campo>
      <Campo id="r-mec" label="Mecânico / oficina">
        <input id="r-mec" className="input" value={f.mecanico} onChange={set("mecanico")} />
      </Campo>
      <div className="sm:col-span-2">
        <Campo id="r-desc" label="O que foi feito">
          <textarea id="r-desc" rows={2} className="input" value={f.descricao} onChange={set("descricao")} />
        </Campo>
      </div>
      <Campo id="r-custo" label="Custo total (R$)">
        <input id="r-custo" type="number" inputMode="decimal" min="0" step="0.01" className="input" value={f.custo} onChange={set("custo")} />
      </Campo>

      <fieldset className="rounded-md border-2 border-ink bg-warn-soft p-3 sm:col-span-2">
        <legend className="px-1 font-semibold">Próxima revisão</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo id="r-pdata" label="Data prevista">
            <input id="r-pdata" type="date" className="input" value={f.proxima_data} onChange={setManualCampo("proxima_data")} />
          </Campo>
          <Campo id="r-pkm" label="Quilometragem prevista (km)">
            <input id="r-pkm" type="number" inputMode="numeric" min="0" className="input" value={f.proxima_km} onChange={setManualCampo("proxima_km")} />
          </Campo>
        </div>
        <p className="mt-2 text-sm">Já sugerimos a data e os km com base no intervalo deste veículo. Pode ajustar.</p>
      </fieldset>

      <fieldset className="sm:col-span-2">
        <legend className="mb-2 font-semibold">Peças trocadas</legend>
        <ul className="flex flex-col gap-3">
          {itens.map((it, i) => {
            const est = pecas.find((p) => p.id === it.peca);
            return (
              <li key={i} className="grid grid-cols-[1fr_5.5rem_auto] items-end gap-2 rounded-md border border-line bg-white p-3 sm:grid-cols-[1fr_6rem_auto]">
                <div className={it.peca === OUTRA ? "col-span-3 sm:col-span-1" : ""}>
                  <label htmlFor={`p-${i}`} className="label">
                    Peça {i + 1}
                  </label>
                  <select id={`p-${i}`} className="input" value={it.peca} onChange={(e) => setItem(i, "peca", e.target.value)}>
                    <option value="">Escolha uma peça do estoque</option>
                    {pecas.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome} ({fmtNum(p.quantidade)} em estoque)
                      </option>
                    ))}
                    <option value={OUTRA}>Outra peça (fora do estoque)</option>
                  </select>
                </div>
                <div className={it.peca === OUTRA ? "col-span-2 sm:col-span-1" : ""}>
                  <label htmlFor={`q-${i}`} className="label">
                    Qtd.{est?.unidade ? ` (${est.unidade})` : ""}
                  </label>
                  <input id={`q-${i}`} type="number" min="0" step="any" inputMode="decimal" className="input" value={it.qtd} onChange={(e) => setItem(i, "qtd", e.target.value)} />
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm min-w-11 px-2"
                  onClick={() => setItens((l) => (l.length === 1 ? [{ peca: "", nome: "", qtd: 1 }] : l.filter((_, idx) => idx !== i)))}
                >
                  <Trash className="h-5 w-5" aria-hidden="true" />
                  <span className="sr-only">Remover peça {i + 1}</span>
                </button>
                {it.peca === OUTRA && (
                  <div className="col-span-3">
                    <label htmlFor={`n-${i}`} className="label">
                      Nome da peça
                    </label>
                    <input id={`n-${i}`} className="input" value={it.nome} onChange={(e) => setItem(i, "nome", e.target.value)} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={() => setItens((l) => [...l, { peca: "", nome: "", qtd: 1 }])}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Adicionar outra peça
        </button>
        <p className="mt-2 text-sm text-steel">As peças escolhidas do estoque saem automaticamente ao salvar.</p>
      </fieldset>

      <div className="sm:col-span-2">
        <CampoFotos
          id="r-fotos"
          multiplo
          label="Fotos da revisão e das peças trocadas"
          dica="Até 6 fotos: peças novas, peças antigas, nota ou a placa. No celular, abre a câmera."
          arquivos={fotos}
          onChange={setFotos}
        />
      </div>

      {erro && (
        <div className="sm:col-span-2">
          <Aviso tipo="erro">{erro}</Aviso>
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
        <button type="button" className="btn btn-ghost" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={salvando}>
          {salvando ? "Salvando…" : "Salvar revisão"}
        </button>
      </div>
    </form>
  );
}
