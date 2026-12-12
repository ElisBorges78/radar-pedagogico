import { Link } from "react-router";

export default function NaoEncontrada() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <h1 className="text-5xl font-extrabold">Página não encontrada</h1>
      <p className="mt-4 text-lg text-ink-soft">O endereço que você abriu não existe. Que tal montar o seu plano de estudos?</p>
      <Link to="/novo" className="btn mt-8">
        Criar meu plano
      </Link>
    </div>
  );
}
