import { useEffect, useState, useSyncExternalStore } from "react";
import { pb } from "./pb";
import { dataExpira, validade } from "./validade";

const COLECAO = "acessos";
const EMAIL_ALUNO = "alunos@example.com";
const EMAIL_DONO = "proprietario@example.com";

// Cada código individual vira um login próprio, derivado do próprio código.
export const emailDoCodigo = (c) => `${c.trim().toLowerCase()}@alunos.example.com`;

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function gerarCodigo() {
  const b = new Uint32Array(8);
  crypto.getRandomValues(b);
  const l = Array.from(b, (n) => ALFABETO[n % ALFABETO.length]).join("");
  return `GAB-${l.slice(0, 4)}-${l.slice(4)}`;
}

export async function criarAluno(nome, plano = { nome: "Mensal", dias: 30 }) {
  const codigo = gerarCodigo();
  const rec = await pb.collection(COLECAO).create(
    { email: emailDoCodigo(codigo), password: codigo, passwordConfirm: codigo, role: "aluno", nome: nome.trim(), codigo, plano: plano.nome, expira: dataExpira(plano.dias), emailVisibility: true },
    { requestKey: null },
  );
  return rec;
}

function assinar(cb) {
  return pb.authStore.onChange(cb);
}
function foto() {
  const m = pb.authStore.record;
  return pb.authStore.isValid && m?.collectionName === COLECAO ? `${m.id}|${m.role}|${m.expira || ""}|${m.pediu_renovacao || ""}` : "";
}

// "" quando não há acesso; "aluno" ou "dono" quando há.
export function useAcesso() {
  const s = useSyncExternalStore(assinar, foto, () => "");
  const [checado, setChecado] = useState(!s);
  useEffect(() => {
    let vivo = true;
    if (!foto()) {
      setChecado(true);
      return;
    }
    pb.collection(COLECAO)
      .authRefresh({ requestKey: null })
      .catch((e) => {
        if (e?.status === 401 || e?.status === 403 || e?.status === 404) pb.authStore.clear();
      })
      .finally(() => vivo && setChecado(true));
    return () => {
      vivo = false;
    };
  }, []);
  const [id = "", papel = "", expira = "", pediu = ""] = s ? s.split("|") : [];
  const v = papel === "aluno" ? validade(expira) : { sem: true, vencido: false, dias: null, data: "" };
  return { id, papel, logado: !!s, dono: papel === "dono", checado, expira, vencido: v.vencido, diasRestantes: v.dias, dataFim: v.data, pediuRenovacao: !!pediu };
}

export async function entrarComCodigo(codigo) {
  const c = codigo.trim().toUpperCase();
  for (const email of [emailDoCodigo(c), EMAIL_ALUNO, EMAIL_DONO]) {
    try {
      await pb.collection(COLECAO).authWithPassword(email, c, { requestKey: null });
      return true;
    } catch (e) {
      if (e?.status && e.status !== 400) throw e;
    }
  }
  return false;
}

const DOMINIO_ADMIN = "admin.example.com";
export const usuarioDoEmail = (e) => (e.endsWith("@" + DOMINIO_ADMIN) ? e.slice(0, -DOMINIO_ADMIN.length - 1) : e.split("@")[0]);

export async function entrarAdmin(usuario, senha) {
  const u = usuario.trim().toLowerCase();
  const candidatos = u.includes("@") ? [u] : [`${u}@${DOMINIO_ADMIN}`, `${u}@example.com`];
  for (const email of candidatos) {
    try {
      const r = await pb.collection(COLECAO).authWithPassword(email, senha, { requestKey: null });
      if (r.record.role === "dono") return true;
      pb.authStore.clear();
    } catch (e) {
      if (e?.status && e.status !== 400) throw e;
    }
  }
  return false;
}

export async function trocarCredenciaisAdmin({ usuario, atual, nova }) {
  const u = usuario.trim().toLowerCase();
  await pb.send("/api/admin-conta", { method: "POST", body: { usuario: u, atual, nova }, requestKey: null });
  await pb.collection(COLECAO).authWithPassword(`${u}@${DOMINIO_ADMIN}`, nova, { requestKey: null });
}

export function sair() {
  pb.authStore.clear();
}

export async function enviarPedido(dados) {
  await pb.collection("pedidos_acesso").create({ ...dados, atendido: false }, { requestKey: null });
}
