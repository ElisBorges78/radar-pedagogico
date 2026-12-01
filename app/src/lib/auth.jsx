import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { pb } from "./pb.js";
import { AREAS } from "./areas.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

const DOMINIO = "@radar.app";
export const paraEmail = (u) => {
  const x = String(u || "").trim().toLowerCase();
  return x.includes("@") ? x : x + DOMINIO;
};
export const paraUsuario = (email) => String(email || "").replace(new RegExp(DOMINIO + "$"), "");

export const PERFIS = [
  { id: "gestor", nome: "Gestor(a)", ajuda: "Acesso completo à plataforma." },
  { id: "coordenador", nome: "Coordenador(a) de área", ajuda: "Só as áreas marcadas." },
  { id: "tutor", nome: "Professor(a) tutor(a)", ajuda: "Só as áreas marcadas." },
];
// Conta reservada: nunca aparece na lista de tipos que a gestão pode criar.
export const PERFIL_ADMIN = { id: "administrador", nome: "Administrador(a)", ajuda: "Conta reservada da plataforma." };
// Contas antigas, sem perfil, são de gestão.
export const perfilDe = (conta) => (["coordenador", "tutor", "administrador"].includes(conta?.perfil) ? conta.perfil : "gestor");
export const nomePerfil = (p) => [...PERFIS, PERFIL_ADMIN].find((x) => x.id === p)?.nome || "Gestor(a)";
export const areasDe = (conta) => {
  if (perfilDe(conta) === "gestor" || perfilDe(conta) === "administrador") return AREAS.map((a) => a.id);
  return Array.isArray(conta?.areas) ? conta.areas.filter((id) => AREAS.some((a) => a.id === id)) : [];
};

const valido = () => pb.authStore.isValid && pb.authStore.record?.collectionName === "acessos";

export function AuthProvider({ children }) {
  const [conta, setConta] = useState(valido() ? pb.authStore.record : null);
  const [verificando, setVerificando] = useState(valido());

  useEffect(() => {
    let vivo = true;
    if (valido()) {
      pb.collection("acessos")
        .authRefresh({ requestKey: null })
        .catch(() => pb.authStore.clear())
        .finally(() => vivo && setVerificando(false));
    }
    const parar = pb.authStore.onChange(() => vivo && setConta(valido() ? pb.authStore.record : null));
    return () => {
      vivo = false;
      parar();
    };
  }, []);

  const entrar = useCallback(async (usuario, senha) => {
    await pb.collection("acessos").authWithPassword(paraEmail(usuario), senha, { requestKey: null });
  }, []);
  const sair = useCallback(() => pb.authStore.clear(), []);

  const valor = useMemo(
    () => ({ conta, verificando, entrar, sair, perfil: perfilDe(conta), ehGestor: perfilDe(conta) === "gestor" || perfilDe(conta) === "administrador", ehAdmin: perfilDe(conta) === "administrador", areasPermitidas: areasDe(conta) }),
    [conta, verificando, entrar, sair],
  );
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
