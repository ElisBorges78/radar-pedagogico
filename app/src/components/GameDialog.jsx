import { useEffect, useRef, useState } from "react";
import { pb } from "../lib/pb";

const EMPTY = {
  title: "",
  exe_path: "",
  save_mode: "env",
  save_to_usb: true,
  platform: "windows",
  extra_args: "",
  source: "folder",
  size_gb: "",
  largest_file_gb: "",
};

const field =
  "w-full min-h-11 rounded-lg border border-line bg-ink px-3 py-2 text-fg placeholder:text-dim focus:border-lime focus:outline-hidden focus-visible:ring-2 focus-visible:ring-lime";

export default function GameDialog({ game, open, onClose, onSaved }) {
  const ref = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setForm(
        game
          ? {
              title: game.title || "",
              exe_path: game.exe_path || "",
              save_mode: game.save_mode || "env",
              save_to_usb: game.save_to_usb !== false,
              platform: game.platform || "windows",
              extra_args: game.extra_args || "",
              source: game.source || "folder",
              size_gb: game.size_gb ?? "",
              largest_file_gb: game.largest_file_gb ?? "",
            }
          : EMPTY,
      );
      setError("");
      d.showModal();
    }
    if (!open && d.open) d.close();
  }, [open, game]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Informe o nome do jogo.");
      return;
    }
    setSaving(true);
    setError("");
    const data = {
      title: form.title.trim(),
      exe_path: form.exe_path.trim(),
      save_mode: form.save_mode,
      save_to_usb: form.save_to_usb,
      platform: form.platform,
      extra_args: form.extra_args.trim(),
      source: form.source,
      size_gb: Number(String(form.size_gb).replace(",", ".")) || 0,
      largest_file_gb: Number(String(form.largest_file_gb).replace(",", ".")) || 0,
    };
    try {
      if (game) await pb.collection("games").update(game.id, data, { requestKey: null });
      else await pb.collection("games").create(data, { requestKey: null });
      await onSaved();
      onClose();
    } catch {
      setError("Não foi possível salvar agora. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto w-[calc(100%-1.5rem)] max-w-xl rounded-2xl border border-line bg-panel p-0 text-fg backdrop:bg-black/70"
    >
      <form onSubmit={submit} noValidate className="flex max-h-[90vh] flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-xl font-bold">{game ? "Editar jogo" : "Adicionar jogo"}</h2>
            <p className="mt-1 text-sm text-soft">Cadastre como o jogo deve rodar a partir do pendrive.</p>
          </div>
          <button type="button" onClick={onClose} className="btn-ghost min-h-11 min-w-11 shrink-0" aria-label="Fechar">
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          <div>
            <label htmlFor="g-title" className="mb-1.5 block text-sm font-semibold">
              Nome do jogo
            </label>
            <input
              id="g-title"
              className={field}
              value={form.title}
              onChange={set("title")}
              aria-invalid={error && !form.title.trim() ? "true" : undefined}
              aria-describedby={error ? "g-error" : undefined}
              placeholder="Ex.: Euro Truck Simulator 2"
            />
          </div>

          <div>
            <label htmlFor="g-exe" className="mb-1.5 block text-sm font-semibold">
              Executável principal (.exe, .sh ou AppImage)
            </label>
            <input
              id="g-exe"
              className={`${field} font-mono text-sm`}
              value={form.exe_path}
              onChange={set("exe_path")}
              placeholder="bin\win_x64\jogo.exe"
            />
            <p className="mt-1 text-xs text-soft">Caminho dentro da pasta do jogo. Pode deixar em branco e escolher depois.</p>
          </div>

          <div>
            <label htmlFor="g-platform" className="mb-1.5 block text-sm font-semibold">
              Versão do jogo
            </label>
            <select id="g-platform" className={field} value={form.platform} onChange={set("platform")}>
              <option value="windows">Windows (.exe) — no Linux roda pelo Wine</option>
              <option value="linux">Linux nativo (.sh, AppImage)</option>
            </select>
          </div>

          <label
            className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3 has-focus-visible:ring-2 has-focus-visible:ring-lime ${
              form.save_to_usb ? "border-lime bg-lime/10" : "border-line"
            }`}
          >
            <input
              type="checkbox"
              checked={form.save_to_usb}
              onChange={(e) => setForm((f) => ({ ...f, save_to_usb: e.target.checked }))}
              className="mt-1 size-4 accent-lime"
            />
            <span>
              <span className="block text-sm font-semibold">Guardar todo o progresso no pendrive</span>
              <span className="block text-xs text-soft">Saves e configurações acompanham você em qualquer computador.</span>
            </span>
          </label>

          <fieldset disabled={!form.save_to_usb} className="disabled:opacity-50">
            <legend className="mb-2 text-sm font-semibold">Como redirecionar os saves</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                ["env", "Redirecionar pastas do usuário", "Windows: USERPROFILE/APPDATA · Linux: HOME/XDG"],
                ["homedir", "Parâmetro -homedir", "Para Euro Truck Simulator 2 / ATS"],
              ].map(([v, t, d]) => (
                <label
                  key={v}
                  className={`flex min-h-11 cursor-pointer gap-3 rounded-lg border p-3 has-focus-visible:ring-2 has-focus-visible:ring-lime ${
                    form.save_mode === v ? "border-lime bg-lime/10" : "border-line"
                  }`}
                >
                  <input
                    type="radio"
                    name="save_mode"
                    value={v}
                    checked={form.save_mode === v}
                    onChange={set("save_mode")}
                    className="mt-1 size-4 accent-lime"
                  />
                  <span>
                    <span className="block text-sm font-semibold">{t}</span>
                    <span className="block text-xs text-soft">{d}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="g-args" className="mb-1.5 block text-sm font-semibold">
              Argumentos extras (opcional)
            </label>
            <input
              id="g-args"
              className={`${field} font-mono text-sm`}
              value={form.extra_args}
              onChange={set("extra_args")}
              placeholder="-windowed -nointro"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="g-source" className="mb-1.5 block text-sm font-semibold">
                Origem
              </label>
              <select id="g-source" className={field} value={form.source} onChange={set("source")}>
                <option value="folder">Pasta</option>
                <option value="zip">.ZIP</option>
                <option value="rar">.RAR</option>
              </select>
            </div>
            <div>
              <label htmlFor="g-size" className="mb-1.5 block text-sm font-semibold">
                Tamanho (GB)
              </label>
              <input id="g-size" inputMode="decimal" className={field} value={form.size_gb} onChange={set("size_gb")} placeholder="18,4" />
            </div>
            <div>
              <label htmlFor="g-big" className="mb-1.5 block text-sm font-semibold">
                Maior arquivo (GB)
              </label>
              <input id="g-big" inputMode="decimal" className={field} value={form.largest_file_gb} onChange={set("largest_file_gb")} placeholder="2,1" />
            </div>
          </div>

          {error && (
            <p id="g-error" role="alert" className="rounded-lg border border-flame/60 bg-flame/10 px-3 py-2 text-sm text-fg">
              <span aria-hidden="true">⚠ </span>
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button type="button" onClick={onClose} className="btn-ghost justify-center">
            Cancelar
          </button>
          <button type="submit" disabled={saving} className="btn-lime justify-center">
            {saving ? "Salvando…" : game ? "Salvar alterações" : "Adicionar à biblioteca"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
