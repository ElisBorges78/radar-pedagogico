/**
 * Fila de sincronização offline.
 * Quando o dispositivo está sem internet, os lançamentos são guardados
 * localmente e enviados automaticamente assim que a conexão voltar.
 */
import { pb } from "./pb";

const QUEUE_KEY = "iema_sync_queue";

/** Lê a fila local */
function lerFila() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
  } catch {
    return [];
  }
}

/** Grava a fila local */
function gravarFila(fila) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(fila));
}

/** Adiciona um registro pendente à fila */
export function enfileirar(colecao, dados) {
  const fila = lerFila();
  fila.push({ id: crypto.randomUUID(), colecao, dados, tentativas: 0 });
  gravarFila(fila);
}

/** Quantos itens ainda aguardam envio */
export function totalPendente() {
  return lerFila().length;
}

/**
 * Tenta enviar todos os itens da fila.
 * Chamado automaticamente quando a conexão é restaurada.
 * Retorna { enviados, erros }.
 */
export async function sincronizarFila() {
  const fila = lerFila();
  if (fila.length === 0) return { enviados: 0, erros: 0 };

  const novaFila = [];
  let enviados = 0;
  let erros = 0;

  for (const item of fila) {
    try {
      await pb.collection(item.colecao).create(item.dados);
      enviados++;
    } catch (err) {
      // Se foi erro de rede (offline ainda), mantém na fila
      if (!err?.status || err?.status === 0) {
        novaFila.push({ ...item, tentativas: (item.tentativas || 0) + 1 });
        erros++;
      }
      // Se erro do servidor (ex: 400), descarta para não bloquear a fila
    }
  }

  gravarFila(novaFila);
  return { enviados, erros };
}

/**
 * Inicia o listener de reconexão.
 * Chame uma vez ao montar o app.
 * Retorna uma função de cleanup para o useEffect.
 */
export function iniciarListenerSync(aoSincronizar) {
  async function handleOnline() {
    const resultado = await sincronizarFila();
    if (resultado.enviados > 0 && aoSincronizar) {
      aoSincronizar(resultado);
    }
  }

  window.addEventListener("online", handleOnline);
  return () => window.removeEventListener("online", handleOnline);
}
