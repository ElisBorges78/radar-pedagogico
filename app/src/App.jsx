import { Routes, Route } from "react-router";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Cursos from "./pages/Cursos.jsx";
import BancoTalentos from "./pages/BancoTalentos.jsx";
import EnviarCurriculo from "./pages/EnviarCurriculo.jsx";
import Admin from "./pages/Admin.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/cursos" element={<Cursos />} />
        <Route path="/banco-de-talentos" element={<BancoTalentos />} />
        <Route path="/enviar-curriculo" element={<EnviarCurriculo />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
