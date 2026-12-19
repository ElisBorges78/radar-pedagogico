import { useCallback, useEffect, useState } from "react";
import { pb } from "../lib/pb.js";

export default function Admin() {
  const [authed, setAuthed] = useState(pb.authStore.isValid && pb.authStore.record?.collectionName === "staff");
  const [items, setItems] = useState([]);
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setItems(await pb.collection("curriculos").getFullList({ sort: "-created", requestKey: null }));
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    pb.collection("staff").authRefresh().then(load).catch(() => { pb.authStore.clear(); setAuthed(false); });
  }, [authed, load]);

  async function login(e) {
    e.preventDefault();
    setLoginError("");
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    try {
      await pb.collection("staff").authWithPassword(String(fd.get("email")).trim(), String(fd.get("password")));
      setAuthed(true);
    } catch {
      setLoginError("E-mail ou senha incorretos.");
    } finally {
      setBusy(false);
    }
  }

  async function toggle(item) {
    await pb.collection("curriculos").update(item.id, { approved: !item.approved }, { requestKey: null });
    load();
  }

  async function remove(item) {
    if (!window.confirm(`Apagar o currículo de ${item.name}? Isso não pode ser desfeito.`)) return;
    await pb.collection("curriculos").delete(item.id, { requestKey: null });
    load();
  }

  if (!authed) {
    return (
      <section className="mx-auto max-w-md px-5 py-16">
        <h1 className="text-4xl font-extrabold text-brand">Área da coordenação</h1>
        <p className="mt-2 text-muted">Entre para aprovar os currículos que aparecem no Banco de Talentos.</p>
        <form onSubmit={login} className="mt-8 space-y-5 rounded-3xl border-2 border-ink/10 bg-white p-6">
          <div>
            <label htmlFor="email" className="block font-bold text-ink">E-mail</label>
            <input id="email" name="email" type="email" required autoComplete="username" className="mt-1 min-h-12 w-full rounded-xl border-2 border-ink/25 px-4 text-ink focus:border-brand" />
          </div>
          <div>
            <label htmlFor="password" className="block font-bold text-ink">Senha</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="mt-1 min-h-12 w-full rounded-xl border-2 border-ink/25 px-4 text-ink focus:border-brand" />
          </div>
          {loginError && <p role="alert" className="font-semibold text-red-800">{loginError}</p>}
          <button disabled={busy} className="min-h-12 w-full rounded-full bg-brand font-semibold text-white hover:bg-ink disabled:opacity-60">{busy ? "Entrando…" : "Entrar"}</button>
        </form>
      </section>
    );
  }

  const pending = items.filter((i) => !i.approved);
  const approved = items.filter((i) => i.approved);

  const Row = ({ item }) => (
    <li className="flex flex-col gap-3 rounded-2xl border-2 border-ink/10 bg-white p-4 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <p className="font-display break-words text-lg font-bold text-ink">{item.name}</p>
        <p className="text-sm text-muted">{item.course} · {item.year} · {item.email}</p>
        {item.resume && (
          <a className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4" target="_blank" rel="noreferrer" href={pb.files.getURL(item, item.resume)}>
            Abrir currículo (PDF)
          </a>
        )}
      </div>
      <div className="flex gap-2">
        <button onClick={() => toggle(item)} className={`min-h-11 rounded-full px-5 font-semibold ${item.approved ? "border-2 border-brand text-brand hover:bg-brand-soft" : "bg-brand text-white hover:bg-ink"}`}>
          {item.approved ? "Ocultar" : "Aprovar"}
        </button>
        <button onClick={() => remove(item)} className="min-h-11 rounded-full border-2 border-red-800 px-5 font-semibold text-red-900 hover:bg-red-50">Apagar</button>
      </div>
    </li>
  );

  return (
    <section className="mx-auto max-w-4xl px-5 py-12">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold text-brand">Currículos recebidos</h1>
        <button onClick={() => { pb.authStore.clear(); setAuthed(false); }} className="min-h-11 rounded-full border-2 border-brand px-5 font-semibold text-brand hover:bg-brand-soft">Sair</button>
      </div>

      <h2 className="mt-10 text-2xl font-bold text-ink">Aguardando aprovação ({pending.length})</h2>
      <ul className="mt-4 space-y-3">
        {pending.length === 0 && <li className="text-muted">Nenhum currículo novo no momento.</li>}
        {pending.map((i) => <Row key={i.id} item={i} />)}
      </ul>

      <h2 className="mt-10 text-2xl font-bold text-ink">Aparecendo no Banco de Talentos ({approved.length})</h2>
      <ul className="mt-4 space-y-3">
        {approved.length === 0 && <li className="text-muted">Ainda não há currículos aprovados.</li>}
        {approved.map((i) => <Row key={i.id} item={i} />)}
      </ul>
    </section>
  );
}
