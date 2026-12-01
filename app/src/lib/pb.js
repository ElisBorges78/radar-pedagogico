import PocketBase from 'pocketbase';

// Em máquina local: define VITE_PB_URL=http://localhost:8090 no arquivo .env.local
// Na plataforma hospedada: usa a URL padrão (sem parâmetro = relativo ao host atual)
const pbUrl = import.meta.env.VITE_PB_URL || '';

export const pb = new PocketBase(pbUrl || undefined);
