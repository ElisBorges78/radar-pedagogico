// Plugin Vite para resolver imports "icon:nome" usando lucide-react
// Versão para instalação local (máquina física)
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function findLucideDir() {
  // Tenta encontrar o lucide-react instalado localmente
  try {
    const lucidePkg = require.resolve('lucide-react/package.json');
    const base = lucidePkg.replace('/package.json', '');
    const candidates = [
      base + '/dist/esm/icons',
      base + '/dist/cjs/icons',
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return c;
    }
  } catch {}
  return null;
}

let VALID;
function validNames(iconDir) {
  if (VALID) return VALID;
  try {
    VALID = new Set(
      fs.readdirSync(iconDir)
        .filter(f => f.endsWith('.mjs') || f.endsWith('.js'))
        .map(f => f.replace(/\.(mjs|js)$/, ''))
    );
  } catch {
    VALID = new Set();
  }
  return VALID;
}

export function iconResolver({ prefix = 'icon:', fallback = 'circle' } = {}) {
  const VPREFIX = '\0' + prefix;
  const iconDir = findLucideDir();

  return {
    name: 'local-icon-resolver',
    enforce: 'pre',
    resolveId(id) {
      if (id.startsWith(prefix)) return '\0' + id;
    },
    load(id) {
      if (!id.startsWith(VPREFIX)) return;
      const name = id.slice(VPREFIX.length);
      if (!iconDir) {
        this.warn(`lucide-react não encontrado — ícone "${name}" não será exibido.`);
        return `export default function() { return null; }`;
      }
      const valid = validNames(iconDir);
      const real = valid.has(name) ? name : fallback;
      if (real !== name) {
        this.warn(`Ícone "${name}" não encontrado — usando "${fallback}".`);
      }
      const ext = fs.existsSync(`${iconDir}/${real}.mjs`) ? '.mjs' : '.js';
      return `export { default } from "${iconDir}/${real}${ext}";`;
    },
  };
}
