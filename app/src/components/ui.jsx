import { useEffect, useRef, useState } from "react";
import X from "icon:x";
import AlertTriangle from "icon:triangle-alert";
import Clock from "icon:clock";
import CheckCircle from "icon:circle-check";
import Minus from "icon:minus";

export function Modal({ aberto, onClose, titulo, children, largo = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={`m-auto w-[calc(100%-1.5rem)] ${largo ? "max-w-2xl" : "max-w-md"} max-h-[92vh] rounded-lg border-2 border-ink bg-card p-0 text-ink shadow-[6px_6px_0_0_var(--color-ink)]`}
    >
      {aberto && (
        <div className="flex max-h-[92vh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b-2 border-ink bg-amber px-4 py-3">
            <h2 className="h-display text-2xl">{titulo}</h2>
            <button type="button" onClick={onClose} className="btn btn-ghost btn-sm min-w-11 px-2">
              <X className="h-5 w-5" />
              <span className="sr-only">Fechar</span>
            </button>
          </div>
          <div className="overflow-y-auto p-4 sm:p-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}

export function Campo({ id, label, children, dica }) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {dica && <p className="mt-1 text-sm text-steel">{dica}</p>}
    </div>
  );
}

const estilos = {
  atrasada: { cls: "bg-alert text-white border-alert", Icon: AlertTriangle, rotulo: "Atrasada" },
  proxima: { cls: "bg-warn-soft text-ink border-ink", Icon: Clock, rotulo: "Próxima" },
  ok: { cls: "bg-ok-soft text-ok border-ok", Icon: CheckCircle, rotulo: "Em dia" },
  sem: { cls: "bg-white text-steel border-steel", Icon: Minus, rotulo: "Sem agenda" },
  zerado: { cls: "bg-alert text-white border-alert", Icon: AlertTriangle, rotulo: "Zerado" },
  baixo: { cls: "bg-warn-soft text-ink border-ink", Icon: AlertTriangle, rotulo: "Estoque baixo" },
};

export function Selo({ nivel, rotulo }) {
  const e = estilos[nivel] || estilos.sem;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-semibold ${e.cls}`}>
      <e.Icon className="h-4 w-4" aria-hidden="true" />
      {rotulo || e.rotulo}
    </span>
  );
}

export function Vazio({ icone: Icone, titulo, children }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center">
      {Icone && <Icone className="h-9 w-9 text-steel" aria-hidden="true" />}
      <p className="h-display text-2xl">{titulo}</p>
      <div className="max-w-md text-steel">{children}</div>
    </div>
  );
}

export function Carregando() {
  return (
    <div className="card px-6 py-10 text-center text-steel" role="status">
      Carregando informações…
    </div>
  );
}

export function Aviso({ tipo = "info", children }) {
  const cls =
    tipo === "erro"
      ? "border-alert bg-alert-soft text-alert"
      : tipo === "ok"
        ? "border-ok bg-ok-soft text-ok"
        : "border-ink bg-warn-soft text-ink";
  return (
    <div role={tipo === "erro" ? "alert" : "status"} className={`rounded-md border-2 px-3 py-2 text-sm font-semibold ${cls}`}>
      {children}
    </div>
  );
}

export function Cabecalho({ titulo, sub, children }) {
  return (
    <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="h-display text-4xl sm:text-5xl">{titulo}</h1>
        {sub && <p className="mt-2 max-w-2xl text-steel">{sub}</p>}
      </div>
      {children && <div className="no-print flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

async function reduzirFoto(arquivo) {
  try {
    if (arquivo.size < 400 * 1024) return arquivo;
    const bmp = await createImageBitmap(arquivo);
    const escala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * escala);
    c.height = Math.round(bmp.height * escala);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.8));
    if (!blob || blob.size >= arquivo.size) return arquivo;
    return new File([blob], arquivo.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return arquivo;
  }
}

export function CampoFotos({ id, label, dica, multiplo, arquivos, onChange }) {
  const [urls, setUrls] = useState([]);
  useEffect(() => {
    const u = arquivos.map((a) => URL.createObjectURL(a));
    setUrls(u);
    return () => u.forEach((x) => URL.revokeObjectURL(x));
  }, [arquivos]);
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        multiple={multiplo}
        className="input file:mr-3 file:rounded-md file:border-0 file:bg-ink file:px-3 file:py-1.5 file:font-semibold file:text-white"
        onChange={async (e) => {
          const lista = Array.from(e.target.files || []).slice(0, multiplo ? 6 : 1);
          onChange(await Promise.all(lista.map(reduzirFoto)));
        }}
      />
      {dica && <p className="mt-1 text-sm text-steel">{dica}</p>}
      {urls.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {urls.map((u, i) => (
            <li key={u}>
              <img src={u} alt={`Pré-visualização da foto ${i + 1}`} className="h-20 w-20 rounded-md border border-ink object-cover" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
