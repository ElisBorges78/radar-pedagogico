import { Link } from "react-router";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-5xl font-extrabold text-brand">Página não encontrada</h1>
      <p className="mt-4 text-lg text-muted">O endereço que você abriu não existe por aqui.</p>
      <Link to="/" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-brand px-7 font-semibold text-white hover:bg-ink">Voltar ao início</Link>
    </section>
  );
}
