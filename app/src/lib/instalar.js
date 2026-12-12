import { useEffect, useState } from "react";

let evento = null;
const ouvintes = new Set();
const avisar = () => ouvintes.forEach((f) => f());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    evento = e;
    avisar();
  });
  window.addEventListener("appinstalled", () => {
    evento = null;
    avisar();
  });
}

const jaInstalado = () =>
  typeof window !== "undefined" &&
  (window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true);

const ehIOS = () => typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);

export function useInstalar() {
  const [, forcar] = useState(0);
  useEffect(() => {
    const f = () => forcar((n) => n + 1);
    ouvintes.add(f);
    return () => ouvintes.delete(f);
  }, []);

  return {
    instalado: jaInstalado(),
    podeInstalar: Boolean(evento),
    ios: ehIOS(),
    instalar: async () => {
      if (!evento) return;
      evento.prompt();
      await evento.userChoice.catch(() => {});
      evento = null;
      avisar();
    },
  };
}
