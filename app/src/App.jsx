import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { RadarProvider } from "./lib/store.jsx";
import { AuthProvider, useAuth } from "./lib/auth.jsx";
import Login from "./pages/Login.jsx";
import Layout from "./components/Layout.jsx";
import Overview from "./pages/Overview.jsx";
import { RECURSOS } from "./lib/recursos.js";

const Graficos = lazy(() => import("./pages/Graficos.jsx"));
const Componentes = lazy(() => import("./pages/Componentes.jsx"));
const Acessos = lazy(() => import("./pages/Acessos.jsx"));
const Importar = lazy(() => import("./pages/Importar.jsx"));
const Alunos = lazy(() => import("./pages/Alunos.jsx"));
const AlunoPainel = lazy(() => import("./pages/AlunoPainel.jsx"));
const Destaques = lazy(() => import("./pages/Destaques.jsx"));
const Levantamento = lazy(() => import("./pages/Levantamento.jsx"));
const Criterios = lazy(() => import("./pages/Criterios.jsx"));
const Conselho = lazy(() => import("./pages/Conselho.jsx"));
const ApresentacaoConselhoPagina = lazy(() => import("./pages/ApresentacaoConselhoPagina.jsx"));
const Areas = lazy(() => import("./pages/Areas.jsx"));
const PlanoColetivo = lazy(() => import("./pages/PlanoColetivo.jsx"));
const Gestao = lazy(() => import("./pages/Gestao.jsx"));
const Administracao = lazy(() => import("./pages/Administracao.jsx"));

function Carregando() {
  return <div className="grid min-h-[40vh] place-items-center text-muted" role="status">Carregando…</div>;
}

export default function App() {
  return (
    <AuthProvider>
      <Porteiro />
    </AuthProvider>
  );
}

function Porteiro() {
  const { conta, verificando } = useAuth();
  if (verificando) return <div className="grid min-h-screen place-items-center bg-ink text-white" role="status">Verificando acesso…</div>;
  if (!conta) return <Login />;
  return <Conteudo key={conta.id} />;
}

function Conteudo() {
  const { ehGestor, ehAdmin } = useAuth();
  if (!ehGestor) {
    return (
      <RadarProvider>
        <Suspense fallback={<Carregando />}>
<Routes>
          <Route element={<Layout />}>
            <Route path="areas" element={<Areas />} />
            <Route path="acessos" element={<Acessos />} />
            <Route path="*" element={<Navigate to="/areas" replace />} />
          </Route>
        </Routes>
</Suspense>
      </RadarProvider>
    );
  }
  return (
    <RadarProvider>
      <Suspense fallback={<Carregando />}>
<Routes>
        <Route element={<Layout />}>
          <Route index element={<Overview />} />
          <Route path="importar" element={<Importar />} />
          <Route path="alunos" element={<Alunos />} />
          <Route path="alunos/:id" element={<AlunoPainel />} />
          <Route path="destaques" element={<Destaques />} />
          <Route path="levantamento" element={<Levantamento />} />
          <Route path="criterios" element={<Criterios />} />
          <Route path="conselho" element={<Conselho />} />
          <Route path="apresentacao-conselho" element={<ApresentacaoConselhoPagina />} />
          <Route path="areas" element={<Areas />} />
          <Route path="gestao" element={<Gestao />} />
          <Route path="plano-coletivo" element={<PlanoColetivo />} />
          <Route path="graficos" element={<Graficos />} />
          <Route path="componentes" element={<Componentes />} />
          <Route path="acessos" element={<Acessos />} />
          {ehAdmin && <Route path="administracao" element={<Administracao />} />}
          {RECURSOS.filter((r) => ehAdmin || r.liberado).map((r) => (
            <Route key={r.id} path={r.to.replace(/^\//, "")} element={<r.Pagina />} />
          ))}
          <Route path="*" element={<Overview />} />
        </Route>
      </Routes>
</Suspense>
    </RadarProvider>
  );
}
