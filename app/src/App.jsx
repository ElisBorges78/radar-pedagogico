import { Routes, Route } from 'react-router';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Marisqueiras from './pages/Marisqueiras.jsx';
import MarisqueiraDetalhe from './pages/MarisqueiraDetalhe.jsx';
import Saberes from './pages/Saberes.jsx';
import Receitas from './pages/Receitas.jsx';
import Mapa from './pages/Mapa.jsx';
import Admin from './pages/Admin.jsx';

function NotFound() {
  return (
    <main className="bg-ocean-950 min-h-screen flex items-center justify-center">
      <div className="text-center px-4">
        <div className="text-6xl mb-4">🌊</div>
        <h1 className="font-display font-black text-4xl text-white mb-4">Maré Funda</h1>
        <p className="text-ocean-300 font-body mb-6">Esta página não existe. Talvez a maré a levou.</p>
        <a href="/" className="text-sand-400 hover:text-sand-300 font-body underline">
          ← Voltar ao início
        </a>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <div className="bg-ocean-950">
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/marisqueiras" element={<Marisqueiras />} />
        <Route path="/marisqueiras/:id" element={<MarisqueiraDetalhe />} />
        <Route path="/saberes" element={<Saberes />} />
        <Route path="/receitas" element={<Receitas />} />
        <Route path="/mapa" element={<Mapa />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}
