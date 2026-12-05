export const GIB_FAT32 = 4; // arquivos >= 4 GiB não cabem em FAT32
export const MARGIN_GB = 150 / 1024; // margem de segurança de 150 MB

export function fmtGB(gb) {
  const n = Number(gb) || 0;
  if (n < 1) return `${Math.round(n * 1024)} MB`;
  return `${n.toFixed(n >= 100 ? 0 : 1).replace(".", ",")} GB`;
}

export function slugify(name) {
  const cleaned = [...String(name)]
    .map((ch) => (/[\p{L}\p{N} _-]/u.test(ch) ? ch : "_"))
    .join("")
    .trim();
  return cleaned.split(/\s+/).filter(Boolean).join("_") || "jogo_portatil";
}

export function launchCommand(game) {
  const slug = slugify(game.title);
  const linux = game.platform === "linux";
  const exe = (game.exe_path || (linux ? "jogo.sh" : "jogo.exe")).replace(/\\/g, linux ? "/" : "\\");
  const extra = (game.extra_args || "").trim();
  if (game.save_to_usb === false) {
    return `Games/${slug}/${exe}${extra ? " " + extra : ""} · progresso no próprio computador`;
  }
  if (linux) {
    if (game.save_mode === "homedir") return `Games/${slug}/${exe} -homedir SaveData/${slug}${extra ? " " + extra : ""}`;
    return `HOME → SaveData/${slug}/ · Games/${slug}/${exe}${extra ? " " + extra : ""}`;
  }
  if (game.save_mode === "homedir") {
    return `Games\\${slug}\\${exe} -homedir SaveData\\${slug}${extra ? " " + extra : ""}`;
  }
  return `USERPROFILE / APPDATA → SaveData\\${slug}\\ · Games\\${slug}\\${exe}${extra ? " " + extra : ""}`;
}

export function buildCatalogJson(games) {
  return JSON.stringify(
    games.map((g) => ({
      title: g.title,
      slug: slugify(g.title),
      rel_exe: g.exe_path || "",
      save_mode: g.save_mode || "env",
      save_to_usb: g.save_to_usb !== false,
      extra_args: g.extra_args || "",
    })),
    null,
    2,
  );
}

export function downloadText(filename, text) {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
