import { Link } from 'react-router';

export default function Footer() {
  return (
    <footer className="bg-ocean-950 border-t border-ocean-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-ocean-300 text-xl">🌊</span>
              <span className="font-display font-bold text-xl text-white">MARÉTEC</span>
            </div>
            <p className="text-ocean-300 text-sm font-body leading-relaxed">
              Tecnologia, cultura e inovação a serviço dos saberes das marisqueiras de Cururupu.
            </p>
          </div>
          <div>
            <h3 className="text-white font-display font-bold mb-4">Explore</h3>
            <ul className="space-y-2">
              {[
                { to: '/marisqueiras', label: 'Quem são as Marisqueiras?' },
                { to: '/saberes', label: 'Você Sabia?' },
                { to: '/receitas', label: 'Receitas & Técnicas' },
                { to: '/mapa', label: 'Mapa Vivo' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-ocean-300 hover:text-sand-300 text-sm font-body transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-white font-display font-bold mb-4">Território</h3>
            <p className="text-ocean-300 text-sm font-body leading-relaxed">
              Cururupu, Maranhão — Brasil<br />
              Um projeto de memória, cultura e tecnologia a serviço das comunidades tradicionais.
            </p>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-ocean-800 text-center">
          <p className="text-ocean-400 text-xs font-body">
            © MARÉTEC — Preservando saberes, atravessando marés.
          </p>
        </div>
      </div>
    </footer>
  );
}
