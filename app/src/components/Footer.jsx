export default function Footer() {
  return (
    <footer className="bg-[#1a3a2a] text-green-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
        <div>
          <blockquote className="text-green-200 italic text-base leading-relaxed border-l-4 border-[#f5c842] pl-4">
            "Nossas vozes constroem memórias.<br />
            Nossas memórias constroem o futuro."
          </blockquote>
        </div>
        <div className="text-green-300 space-y-1">
          <p>Projeto desenvolvido com e para a comunidade escolar.</p>
          <p>Em consonância com as Leis nº 10.639/2003 e nº 11.645/2008.</p>
        </div>
        <div className="text-green-300">
          <p className="font-semibold text-white mb-1">Mapa das Vozes © 2026</p>
          <p>Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
