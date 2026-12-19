import { Navigate, Route, Routes } from "react-router";
import Layout from "./components/Layout";
import Portao, { Pedir, Protegida } from "./components/Portao";
import { useAcesso } from "./lib/acesso";
import Home from "./pages/Home";
import Novo from "./pages/Novo";
import Plano from "./pages/Plano";
import Planos from "./pages/Planos";
import Pedidos from "./pages/Pedidos";
import Alunos from "./pages/Alunos";
import AdminConta from "./pages/AdminConta";
import AdminLogin from "./components/AdminLogin";
import NaoEncontrada from "./pages/NaoEncontrada";

export default function App() {
  const acesso = useAcesso();
  return (
    <Routes>
      <Route element={<Layout acesso={acesso} />}>
        <Route path="/" element={<Home acesso={acesso} />} />
        <Route path="/entrar" element={<Portao />} />
        <Route path="/pedir" element={<Pedir />} />
        <Route path="/novo" element={<Protegida acesso={acesso}><Novo /></Protegida>} />
        <Route path="/planos" element={<Protegida acesso={acesso}><Planos /></Protegida>} />
        <Route path="/plano/:id" element={<Protegida acesso={acesso}><Plano /></Protegida>} />
        <Route path="/admin" element={acesso.dono ? <Navigate to="/pedidos" replace /> : <AdminLogin />} />
        <Route path="/conta-admin" element={<AdminConta acesso={acesso} />} />
        <Route path="/pedidos" element={<Pedidos acesso={acesso} />} />
        <Route path="/alunos" element={<Alunos acesso={acesso} />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  );
}
