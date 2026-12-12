import { Link, Route, Routes } from "react-router";
import { DadosProvider } from "./lib/dados.jsx";
import Layout from "./components/Layout.jsx";
import Painel from "./pages/Painel.jsx";
import Veiculos from "./pages/Veiculos.jsx";
import VeiculoDetalhe from "./pages/VeiculoDetalhe.jsx";
import Estoque from "./pages/Estoque.jsx";
import Compras from "./pages/Compras.jsx";
import Backup from "./pages/Backup.jsx";
import Atalhos from "./pages/Atalhos.jsx";

function NaoEncontrada() {
  return (
    <div className="card-strong p-8 text-center">
      <h1 className="h-display text-4xl">Página não encontrada</h1>
      <Link to="/" className="btn btn-primary mt-4">
        Voltar ao painel
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <DadosProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Painel />} />
          <Route path="/atalhos" element={<Atalhos />} />
          <Route path="/veiculos" element={<Veiculos />} />
          <Route path="/veiculos/:id" element={<VeiculoDetalhe />} />
          <Route path="/estoque" element={<Estoque />} />
          <Route path="/compras" element={<Compras />} />
          <Route path="/backup" element={<Backup />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </DadosProvider>
  );
}
