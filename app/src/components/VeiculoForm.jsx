import { useState } from "react";
import { pb } from "../lib/pb";
import { Aviso, Campo, CampoFotos } from "./ui.jsx";

const num = (v) => (v === "" || v == null ? 0 : Number(v));

export default function VeiculoForm({ veiculo, onSalvo, onCancelar }) {
  const [f, setF] = useState({
    placa: veiculo?.placa || "",
    marca: veiculo?.marca || "",
    modelo: veiculo?.modelo || "",
    ano: veiculo?.ano || "",
    tipo: veiculo?.tipo || "Utilitário",
    km_atual: veiculo?.km_atual ?? "",
    responsavel: veiculo?.responsavel || "",
    intervalo_km: veiculo?.intervalo_km ?? 10000,
    intervalo_meses: veiculo?.intervalo_meses ?? 6,
  });
  const [fotos, setFotos] = useState([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    setErro("");
    setSalvando(true);
    const dados = {
      ...f,
      placa: f.placa.trim().toUpperCase(),
      modelo: f.modelo.trim(),
      ano: num(f.ano),
      km_atual: num(f.km_atual),
      intervalo_km: num(f.intervalo_km),
      intervalo_meses: num(f.intervalo_meses),
    };
    let corpo = dados;
    if (fotos.length) {
      corpo = new FormData();
      Object.entries(dados).forEach(([k, v]) => corpo.append(k, v ?? ""));
      corpo.append("foto", fotos[0]);
    }
    delete dados.foto;
    try {
      const r = veiculo
        ? await pb.collection("veiculos").update(veiculo.id, corpo, { requestKey: null })
        : await pb.collection("veiculos").create(corpo, { requestKey: null });
      onSalvo(r);
    } catch {
      setErro("Não foi possível salvar o veículo. Confira os campos e tente de novo.");
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="grid gap-4 sm:grid-cols-2">
      <Campo id="v-placa" label="Placa">
        <input id="v-placa" className="input font-mono uppercase" required value={f.placa} onChange={set("placa")} />
      </Campo>
      <Campo id="v-tipo" label="Tipo">
        <select id="v-tipo" className="input" value={f.tipo} onChange={set("tipo")}>
          {["Carro", "Utilitário", "Van", "Caminhão", "Moto", "Ônibus", "Máquina"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Campo>
      <Campo id="v-marca" label="Marca">
        <input id="v-marca" className="input" value={f.marca} onChange={set("marca")} />
      </Campo>
      <Campo id="v-modelo" label="Modelo">
        <input id="v-modelo" className="input" required value={f.modelo} onChange={set("modelo")} />
      </Campo>
      <Campo id="v-ano" label="Ano">
        <input id="v-ano" type="number" inputMode="numeric" min="1950" max="2100" className="input" value={f.ano} onChange={set("ano")} />
      </Campo>
      <Campo id="v-km" label="Quilometragem atual (km)">
        <input id="v-km" type="number" inputMode="numeric" min="0" className="input" value={f.km_atual} onChange={set("km_atual")} />
      </Campo>
      <Campo id="v-resp" label="Responsável / motorista">
        <input id="v-resp" className="input sm:col-span-2" value={f.responsavel} onChange={set("responsavel")} />
      </Campo>
      <div className="hidden sm:block" />
      <Campo id="v-ikm" label="Revisar a cada (km)" dica="Usado para sugerir a próxima revisão.">
        <input id="v-ikm" type="number" inputMode="numeric" min="0" className="input" value={f.intervalo_km} onChange={set("intervalo_km")} />
      </Campo>
      <Campo id="v-imes" label="Revisar a cada (meses)">
        <input id="v-imes" type="number" inputMode="numeric" min="0" className="input" value={f.intervalo_meses} onChange={set("intervalo_meses")} />
      </Campo>
      <div className="sm:col-span-2">
        <CampoFotos
          id="v-foto"
          label="Foto do veículo (placa e modelo)"
          dica={veiculo?.foto ? "Já existe uma foto. Escolha outra para trocar." : "Tire uma foto da frente ou traseira mostrando a placa. No celular, abre a câmera."}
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
          {salvando ? "Salvando…" : veiculo ? "Salvar alterações" : "Adicionar veículo"}
        </button>
      </div>
    </form>
  );
}
