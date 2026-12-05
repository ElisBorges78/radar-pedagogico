import re
import os
import sys
import json
import shutil
import ctypes
import zipfile
import datetime
import threading
import subprocess

try:
    import tkinter as tk
    from tkinter import ttk, filedialog, messagebox, simpledialog
except ImportError:
    print("=" * 60)
    print("FALTA A PARTE GRÁFICA DO PYTHON (tkinter).")
    if sys.platform.startswith("linux"):
        print("No Ubuntu/Debian, instale com:")
        print("    sudo apt update && sudo apt install -y python3-tk")
        print("Depois rode com o Python do sistema (não use pyenv/conda):")
        print("    /usr/bin/python3 usb-game-hub.py")
    else:
        print("Reinstale o Python em python.org e deixe marcada a opção 'tcl/tk and IDLE'.")
    print("=" * 60)
    sys.exit(1)

if getattr(sys, "frozen", False):
    USB_ROOT = os.path.dirname(os.path.abspath(sys.executable))
else:
    USB_ROOT = os.path.dirname(os.path.abspath(__file__))

DIR_GAMES = os.path.join(USB_ROOT, "Games")
DIR_SAVEDATA = os.path.join(USB_ROOT, "SaveData")
DIR_BACKUPS = os.path.join(USB_ROOT, "Backups")
CATALOG_FILE = os.path.join(USB_ROOT, "hub_catalog.json")

IS_WINDOWS = os.name == "nt"
IS_LINUX = sys.platform.startswith("linux")
UI_FONT = "Segoe UI" if IS_WINDOWS else "DejaVu Sans"
MONO_FONT = "Consolas" if IS_WINDOWS else "DejaVu Sans Mono"
EXE_FILETYPES = [("Executáveis", "*.exe")] if IS_WINDOWS else [("Todos os arquivos", "*")]

SAFETY_MARGIN_BYTES = 150 * 1024 * 1024  # 150 MB
FAT32_MAX_FILE_BYTES = 4 * 1024 * 1024 * 1024  # 4 GiB


def fmt_bytes(size):
    for unit in ["B", "KB", "MB", "GB", "TB"]:
        if size < 1024.0:
            return f"{size:.2f} {unit}"
        size /= 1024.0
    return f"{size:.2f} PB"


def dir_size(path):
    if not path or not os.path.exists(path):
        return 0
    total = 0
    for root, _, files in os.walk(path):
        for fname in files:
            fpath = os.path.join(root, fname)
            try:
                total += os.path.getsize(fpath)
            except OSError:
                pass
    return total


def slugify(name):
    cleaned = "".join(ch if ch.isalnum() or ch in (" ", "_", "-") else "_" for ch in name).strip()
    return "_".join(cleaned.split()) or "jogo_portatil"


def find_winrar():
    candidates = [
        r"C:\Program Files\WinRAR\WinRAR.exe",
        r"C:\Program Files (x86)\WinRAR\WinRAR.exe",
        r"C:\Program Files\WinRAR\UnRAR.exe",
        r"C:\Program Files (x86)\WinRAR\UnRAR.exe",
        shutil.which("WinRAR.exe"),
        shutil.which("UnRAR.exe"),
        shutil.which("winrar"),
        shutil.which("unrar"),
        shutil.which("7z"),
        shutil.which("7zz"),
        shutil.which("7za"),
    ]
    for path in candidates:
        if path and os.path.isfile(path):
            return path
    return None


def get_filesystem(path):
    drive, _ = os.path.splitdrive(os.path.abspath(path))
    root = f"{drive}\\" if drive else os.path.abspath(path)
    if os.name == "nt":
        vol_name = ctypes.create_unicode_buffer(261)
        serial = ctypes.c_ulong(0)
        max_len = ctypes.c_ulong(0)
        sys_flags = ctypes.c_ulong(0)
        fs_name = ctypes.create_unicode_buffer(261)
        ok = ctypes.windll.kernel32.GetVolumeInformationW(
            root,
            vol_name,
            len(vol_name),
            ctypes.byref(serial),
            ctypes.byref(max_len),
            ctypes.byref(sys_flags),
            fs_name,
            len(fs_name),
        )
        if ok and fs_name.value:
            return fs_name.value.upper()
    elif IS_LINUX:
        return get_filesystem_linux(path)
    return "UNKNOWN"


def get_filesystem_linux(path):
    """Descobre o formato do pendrive no Linux lendo /proc/mounts."""
    names = {
        "vfat": "FAT32", "msdos": "FAT32", "exfat": "EXFAT",
        "ntfs": "NTFS", "ntfs3": "NTFS", "ntfs-3g": "NTFS",
        "ext4": "EXT4", "ext3": "EXT3", "ext2": "EXT2", "btrfs": "BTRFS", "xfs": "XFS",
    }
    real = os.path.realpath(path)
    best_mount, best_type = "", "UNKNOWN"
    try:
        with open("/proc/mounts", "r", encoding="utf-8", errors="ignore") as f:
            for line in f:
                parts = line.split()
                if len(parts) < 3:
                    continue
                mount = parts[1].replace("\\040", " ")
                if (real == mount or real.startswith(mount.rstrip("/") + "/")) and len(mount) >= len(best_mount):
                    best_mount, best_type = mount, parts[2]
    except OSError:
        return "UNKNOWN"
    return names.get(best_type.lower(), best_type.upper())


def supports_symlinks(folder):
    """Formatos como FAT32 e exFAT não aceitam links simbólicos (o Wine usa isso)."""
    probe = os.path.join(folder, ".symlink_probe")
    try:
        if os.path.lexists(probe):
            os.remove(probe)
        os.symlink("probe_target", probe)
        os.remove(probe)
        return True
    except (OSError, NotImplementedError, AttributeError):
        return False


def find_wine():
    for name in ("wine", "wine64"):
        path = shutil.which(name)
        if path:
            return path
    return None


def find_main_executable(game_dir):
    """Procura o executável principal: .exe em qualquer sistema; no Linux também .sh, AppImage e binários."""
    exes, natives = [], []
    skip = (".so", ".dll", ".txt", ".png", ".json", ".dat", ".md", ".pak", ".cfg", ".ini")
    for root, _, files in os.walk(game_dir):
        for fname in sorted(files):
            full = os.path.join(root, fname)
            low = fname.lower()
            if low.endswith(".exe"):
                exes.append(full)
            elif IS_LINUX and not low.endswith(skip) and (
                low.endswith((".sh", ".appimage", ".x86_64", ".x86")) or os.access(full, os.X_OK)
            ):
                natives.append(full)
    if IS_LINUX and natives:
        pick = natives[0]
    elif exes:
        pick = exes[0]
    else:
        return ""
    return os.path.relpath(pick, game_dir)


def inspect_folder(source_dir):
    entries = []
    total_size = 0
    oversized_fat32 = []
    for root, _, files in os.walk(source_dir):
        for fname in files:
            full_path = os.path.join(root, fname)
            try:
                fsize = os.path.getsize(full_path)
            except OSError:
                fsize = 0
            rel_path = os.path.relpath(full_path, source_dir)
            entries.append((rel_path, fsize))
            total_size += fsize
            if fsize >= FAT32_MAX_FILE_BYTES:
                oversized_fat32.append((rel_path, fsize))
    return entries, total_size, oversized_fat32


def inspect_zip(zip_path):
    entries = []
    total_size = 0
    oversized_fat32 = []
    with zipfile.ZipFile(zip_path, "r") as zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            entries.append((info.filename, info.file_size))
            total_size += info.file_size
            if info.file_size >= FAT32_MAX_FILE_BYTES:
                oversized_fat32.append((info.filename, info.file_size))
    return entries, total_size, oversized_fat32


def inspect_rar_estimate(rar_path):
    try:
        rar_size = os.path.getsize(rar_path)
    except OSError:
        rar_size = 0
    estimated_uncompressed = int(rar_size * 1.35)
    oversized_fat32 = [(os.path.basename(rar_path), rar_size)] if rar_size >= FAT32_MAX_FILE_BYTES else []
    return estimated_uncompressed, oversized_fat32


def prepare_env_dirs(save_dir):
    """Cria as pastas que o jogo vai usar como 'perfil de usuário' dentro do pendrive."""
    os.makedirs(os.path.join(save_dir, "AppData", "Roaming"), exist_ok=True)
    os.makedirs(os.path.join(save_dir, "AppData", "Local"), exist_ok=True)
    if IS_LINUX:
        for sub in (".local/share", ".config"):
            os.makedirs(os.path.join(save_dir, *sub.split("/")), exist_ok=True)


def to_wine_path(path):
    """Converte um caminho do Linux para o formato do Wine (unidade Z:)."""
    return "Z:" + os.path.abspath(path).replace("/", "\\")


class USBGamePlatform(tk.Tk):
    def __init__(self):
        super().__init__()
        os.makedirs(DIR_GAMES, exist_ok=True)
        os.makedirs(DIR_SAVEDATA, exist_ok=True)
        os.makedirs(DIR_BACKUPS, exist_ok=True)

        self.fs_type = get_filesystem(USB_ROOT)
        self.cancel_event = threading.Event()
        self.active_proc = None
        self.busy = False
        self.catalog = self.load_catalog()

        self.title(f"USB Game Hub — {USB_ROOT} [{self.fs_type}]")
        self.geometry("1100x580")
        self.configure(bg="#14171d")
        self.resizable(False, False)

        self.build_ui()
        self.refresh_list()

    def load_catalog(self):
        if os.path.exists(CATALOG_FILE):
            try:
                with open(CATALOG_FILE, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if isinstance(data, list):
                        return data
            except Exception:
                pass
        return []

    def save_catalog(self):
        with open(CATALOG_FILE, "w", encoding="utf-8") as f:
            json.dump(self.catalog, f, indent=2, ensure_ascii=False)

    def get_game_footprint(self, item):
        slug = item.get("slug", "")
        g_bytes = dir_size(os.path.join(DIR_GAMES, slug))
        s_bytes = dir_size(os.path.join(DIR_SAVEDATA, slug))
        return g_bytes, s_bytes, g_bytes + s_bytes

    def build_ui(self):
        header = tk.Frame(self, bg="#1e232d", height=64)
        header.pack(fill="x")

        tk.Label(
            header,
            text="USB Game Hub • Execução e Saves 100% no Pendrive",
            font=(UI_FONT, 13, "bold"),
            fg="#f3f4f6",
            bg="#1e232d",
        ).pack(side="left", padx=16, pady=16)

        tk.Button(
            header,
            text="+ Instalar Pasta",
            font=(UI_FONT, 9, "bold"),
            bg="#16a34a",
            fg="#ffffff",
            relief="flat",
            padx=10,
            pady=6,
            cursor="hand2",
            command=self.install_from_folder,
        ).pack(side="right", padx=(6, 16), pady=14)

        tk.Button(
            header,
            text="+ Instalar .ZIP",
            font=(UI_FONT, 9, "bold"),
            bg="#0284c7",
            fg="#ffffff",
            relief="flat",
            padx=10,
            pady=6,
            cursor="hand2",
            command=self.install_from_zip,
        ).pack(side="right", padx=4, pady=14)

        tk.Button(
            header,
            text="+ Instalar .RAR",
            font=(UI_FONT, 9, "bold"),
            bg="#ea580c",
            fg="#ffffff",
            relief="flat",
            padx=10,
            pady=6,
            cursor="hand2",
            command=self.install_from_rar,
        ).pack(side="right", padx=4, pady=14)

        tk.Button(
            header,
            text="Diagnóstico USB",
            font=(UI_FONT, 9, "bold"),
            bg="#374151",
            fg="#ffffff",
            relief="flat",
            padx=10,
            pady=6,
            cursor="hand2",
            command=self.show_diagnostics,
        ).pack(side="right", padx=4, pady=14)

        body = tk.Frame(self, bg="#14171d")
        body.pack(fill="both", expand=True, padx=16, pady=12)

        self.listbox = tk.Listbox(
            body,
            font=(MONO_FONT, 10),
            bg="#1e232d",
            fg="#e5e7eb",
            selectbackground="#2563eb",
            relief="flat",
            activestyle="none",
        )
        self.listbox.pack(fill="both", expand=True, pady=(0, 10))
        self.listbox.bind("<Double-Button-1>", lambda _e: self.launch_game())

        style = ttk.Style(self)
        style.theme_use("default")
        style.configure(
            "Hub.Horizontal.TProgressbar",
            troughcolor="#1e232d",
            background="#16a34a",
            bordercolor="#1e232d",
            lightcolor="#16a34a",
            darkcolor="#16a34a",
            thickness=16,
        )
        self.progress = ttk.Progressbar(
            body,
            style="Hub.Horizontal.TProgressbar",
            orient="horizontal",
            mode="determinate",
            maximum=100,
            value=0,
        )
        self.progress.pack(fill="x", pady=(0, 8))

        status_row = tk.Frame(body, bg="#14171d")
        status_row.pack(fill="x", pady=(0, 8))
        footer = tk.Frame(body, bg="#14171d")
        footer.pack(fill="x")

        tk.Button(
            footer,
            text="▶ INICIAR JOGO",
            font=(UI_FONT, 11, "bold"),
            bg="#2563eb",
            fg="#ffffff",
            relief="flat",
            padx=22,
            pady=8,
            cursor="hand2",
            command=self.launch_game,
        ).pack(side="left")

        free_bytes = shutil.disk_usage(USB_ROOT).free
        self.status_lbl = tk.Label(
            status_row,
            text=f"Unidade: {USB_ROOT} ({self.fs_type}) | Livre: {fmt_bytes(free_bytes)}",
            font=(UI_FONT, 9),
            fg="#9ca3af",
            bg="#14171d",
        )
        self.status_lbl.pack(side="left")

        self.btn_cancel = tk.Button(
            footer,
            text="Cancelar",
            font=(UI_FONT, 9, "bold"),
            bg="#d97706",
            fg="#ffffff",
            relief="flat",
            padx=10,
            pady=6,
            state="disabled",
            command=self.request_cancel,
        )
        self.btn_cancel.pack(side="right", padx=(6, 0))

        tk.Button(
            footer,
            text="Remover",
            font=(UI_FONT, 9),
            bg="#dc2626",
            fg="#ffffff",
            relief="flat",
            padx=10,
            pady=6,
            cursor="hand2",
            command=self.remove_game,
        ).pack(side="right", padx=(6, 0))

        tk.Button(
            footer,
            text="Backup Save",
            font=(UI_FONT, 9, "bold"),
            bg="#7c3aed",
            fg="#ffffff",
            relief="flat",
            padx=10,
            pady=6,
            cursor="hand2",
            command=self.backup_save,
        ).pack(side="right", padx=(6, 0))

        tk.Button(
            footer,
            text="Reparar lista de mods",
            font=(UI_FONT, 9, "bold"),
            bg="#b45309",
            fg="#ffffff",
            relief="flat",
            padx=10,
            pady=6,
            cursor="hand2",
            command=self.repair_mod_list,
        ).pack(side="right", padx=(6, 0))

        tk.Button(
            footer,
            text="Importar Mods (ZIP/RAR)",
            font=(UI_FONT, 9, "bold"),
            bg="#0d9488",
            fg="#ffffff",
            relief="flat",
            padx=10,
            pady=6,
            cursor="hand2",
            command=self.import_mods_archive,
        ).pack(side="right", padx=(6, 0))

        tk.Button(
            footer,
            text="Importar Save",
            font=(UI_FONT, 9, "bold"),
            bg="#0d9488",
            fg="#ffffff",
            relief="flat",
            padx=10,
            pady=6,
            cursor="hand2",
            command=self.import_save,
        ).pack(side="right", padx=(6, 0))

        tk.Button(
            footer,
            text="Editar",
            font=(UI_FONT, 9, "bold"),
            bg="#4b5563",
            fg="#ffffff",
            relief="flat",
            padx=10,
            pady=6,
            cursor="hand2",
            command=self.edit_game,
        ).pack(side="right", padx=(6, 0))

        # (botão INICIAR JOGO fica à esquerda dos botões de ação)

    def refresh_list(self):
        self.listbox.delete(0, tk.END)
        catalog_total_bytes = 0
        for item in self.catalog:
            _, _, total_item_bytes = self.get_game_footprint(item)
            catalog_total_bytes += total_item_bytes
            save_mode = item.get("save_mode", "env") if item.get("save_to_usb", True) else "pc"
            args = item.get("extra_args", "").strip()
            arg_info = f" args='{args}'" if args else ""
            size_str = fmt_bytes(total_item_bytes)
            self.listbox.insert(
                tk.END,
                f"  {item['title']:<24} | {size_str:>10} | save={save_mode:<7}{arg_info}",
            )

        free_bytes = shutil.disk_usage(USB_ROOT).free
        self.status_lbl.config(
            text=(
                f"Unidade: {USB_ROOT} ({self.fs_type}) | "
                f"Catálogo: {fmt_bytes(catalog_total_bytes)} | Livre: {fmt_bytes(free_bytes)}"
            )
        )

    def show_diagnostics(self):
        self.fs_type = get_filesystem(USB_ROOT)
        usage = shutil.disk_usage(USB_ROOT)
        winrar_path = find_winrar() or "Não detectado"
        if IS_LINUX:
            wine_line = f"Wine: {find_wine() or 'Não detectado (necessário para jogos .exe)'}\n"
            os_name = "Linux"
        else:
            wine_line = ""
            os_name = "Windows" if IS_WINDOWS else sys.platform
        alerta_fs = (
            "Atenção: FAT32 bloqueia arquivos >= 4 GiB. Prefira exFAT ou NTFS para jogos grandes."
            if self.fs_type == "FAT32"
            else "Compatível com arquivos grandes (> 4 GiB)."
        )
        messagebox.showinfo(
            "Diagnóstico do Pendrive",
            f"Sistema operacional: {os_name}\n"
            f"Raiz detectada: {USB_ROOT}\n"
            f"Sistema de arquivos: {self.fs_type}\n"
            f"Capacidade total: {fmt_bytes(usage.total)}\n"
            f"Espaço livre: {fmt_bytes(usage.free)}\n"
            f"WinRAR / UnRAR / 7-Zip: {winrar_path}\n"
            f"{wine_line}"
            f"Jogos cadastrados: {len(self.catalog)}\n"
            f"Pasta de saves: {DIR_SAVEDATA}\n"
            f"Pasta de backups: {DIR_BACKUPS}\n\n"
            f"{alerta_fs}",
        )

    def _default_saves_dir(self, item):
        home = os.path.expanduser("~")
        candidates = [
            os.path.join(home, "Documents", "Euro Truck Simulator 2"),
            os.path.join(home, "Documentos", "Euro Truck Simulator 2"),
            os.path.join(home, ".local", "share", "Euro Truck Simulator 2"),
            os.path.join(home, "Documents"),
            os.path.join(home, "Documentos"),
            home,
        ]
        if "american" in item.get("title", "").lower():
            candidates = [c.replace("Euro Truck Simulator 2", "American Truck Simulator") for c in candidates]
        for c in candidates:
            if os.path.isdir(c):
                return c
        return home

    def import_save(self, item=None):
        if item is None:
            sel = self.listbox.curselection()
            if not sel:
                messagebox.showinfo("Selecione um jogo", "Escolha o jogo de destino antes de importar um save.")
                return
            item = self.catalog[sel[0]]
        src_save_dir = filedialog.askdirectory(
            initialdir=self._default_saves_dir(item),
            title=f"Selecione a pasta de saves/mods do PC para '{item['title']}' (ex.: Documentos/Euro Truck Simulator 2)",
        )
        if not src_save_dir:
            return

        dest_save_dir = os.path.join(DIR_SAVEDATA, item["slug"])
        os.makedirs(dest_save_dir, exist_ok=True)
        is_ats = "american" in item.get("title", "").lower()
        game_folder = "American Truck Simulator" if is_ats else "Euro Truck Simulator 2"
        if item.get("save_mode") == "homedir":
            # O jogo espera tudo dentro de uma subpasta com o nome dele (perfis, mod, config...)
            target_sub = os.path.join(dest_save_dir, game_folder)
        else:
            target_sub = dest_save_dir
        os.makedirs(target_sub, exist_ok=True)

        copied_count = 0
        for root, _, files in os.walk(src_save_dir):
            rel_root = os.path.relpath(root, src_save_dir)
            for fname in files:
                src_f = os.path.join(root, fname)
                dst_f = os.path.join(target_sub, fname) if rel_root == "." else os.path.join(target_sub, rel_root, fname)
                os.makedirs(os.path.dirname(dst_f), exist_ok=True)
                shutil.copy2(src_f, dst_f)
                copied_count += 1
                if copied_count % 20 == 0:
                    self.status_lbl.config(text=f"Importando para o pendrive... {copied_count} arquivo(s)")
                    self.update_idletasks()

        self.status_lbl.config(text=f"Importação concluída: {copied_count} arquivo(s).")
        self.refresh_list()
        messagebox.showinfo(
            "Importação concluída",
            f"{copied_count} arquivo(s) (saves, perfis, mapas e mods) copiados para:\n{target_sub}",
        )

    def repair_mod_list(self):
        """Remove dos perfis (ETS2/ATS) os mods ativos cujo arquivo não existe mais na pasta 'mod'."""
        sel = self.listbox.curselection()
        if not sel:
            messagebox.showinfo("Selecione um jogo", "Escolha o Euro Truck Simulator 2 na lista antes de reparar.")
            return
        item = self.catalog[sel[0]]
        is_ats = "american" in item.get("title", "").lower()
        game_folder = "American Truck Simulator" if is_ats else "Euro Truck Simulator 2"
        base = os.path.join(DIR_SAVEDATA, item["slug"])
        if item.get("save_mode") == "homedir" or os.path.isdir(os.path.join(base, game_folder)):
            base = os.path.join(base, game_folder)
        profiles_dir = os.path.join(base, "profiles")
        if not os.path.isdir(profiles_dir):
            messagebox.showinfo("Nada para reparar", f"Nenhum perfil encontrado em:\n{profiles_dir}\n\nAbra o jogo e crie um perfil primeiro.")
            return
        mod_dir = os.path.join(base, "mod")
        present = set()
        if os.path.isdir(mod_dir):
            for f in os.listdir(mod_dir):
                low = f.lower()
                if low.endswith((".scs", ".zip")):
                    present.add(os.path.splitext(low)[0])
        if not messagebox.askyesno(
            "Reparar lista de mods",
            f"Vou limpar, nos perfis de '{item['title']}', os mods ativos cujo arquivo não está na pasta 'mod' do pendrive "
            f"({len(present)} mod(s) encontrados lá).\n\n"
            "Antes de alterar, o app guarda uma cópia (profile.sii.bak) em cada perfil. Feche o jogo antes de continuar.\n\nContinuar?",
        ):
            return

        fixed, removed, skipped = 0, 0, []
        for name in sorted(os.listdir(profiles_dir)):
            path = os.path.join(profiles_dir, name, "profile.sii")
            if not os.path.isfile(path):
                continue
            try:
                with open(path, "r", encoding="utf-8", newline="") as fh:
                    text = fh.read()
            except (UnicodeDecodeError, OSError):
                skipped.append(name)
                continue
            if not text.lstrip("\ufeff").startswith("SiiNunit"):
                skipped.append(name)
                continue
            nl = "\r\n" if "\r\n" in text else "\n"
            lines = text.split(nl)
            kept_mods, out, first_idx, count_idx = [], [], None, None
            for ln in lines:
                m = re.match(r'^(\s*)active_mods\[\d+\]:\s*"([^"|]*)(\|[^"]*)?"\s*$', ln)
                if m:
                    if first_idx is None:
                        first_idx = len(out)
                    if m.group(2).lower() in present:
                        kept_mods.append(ln)
                    else:
                        removed += 1
                    continue
                if re.match(r'^\s*active_mods:\s*\d+\s*$', ln):
                    count_idx = len(out)
                out.append(ln)
            if count_idx is None:
                continue
            indent = re.match(r'^(\s*)', out[count_idx]).group(1)
            out[count_idx] = f"{indent}active_mods: {len(kept_mods)}"
            renum = [re.sub(r'active_mods\[\d+\]', f"active_mods[{i}]", ln) for i, ln in enumerate(kept_mods)]
            out[count_idx + 1:count_idx + 1] = renum
            new_text = nl.join(out)
            if new_text != text:
                try:
                    shutil.copy2(path, path + ".bak")
                    with open(path, "w", encoding="utf-8", newline="") as fh:
                        fh.write(new_text)
                    fixed += 1
                except OSError as exc:
                    skipped.append(f"{name} ({exc})")

        msg = f"Perfis corrigidos: {fixed}\nMods ausentes removidos da lista: {removed}"
        if skipped:
            msg += (
                "\n\nNão consegui ler (formato protegido do jogo): " + ", ".join(skipped) +
                "\nNesse caso, crie um perfil novo no jogo, ou peça ajuda no site."
            )
        messagebox.showinfo("Reparo concluído", msg)

    def import_mods_archive(self):
        """Extrai um .ZIP/.RAR de mods/mapas direto para a pasta de saves do jogo no pendrive."""
        if self.busy:
            return
        sel = self.listbox.curselection()
        if not sel:
            messagebox.showinfo("Selecione um jogo", "Escolha o jogo de destino antes de importar os mods.")
            return
        item = self.catalog[sel[0]]
        if not messagebox.askyesno(
            "Confirmar jogo de destino",
            f"Os mods e mapas serão colocados em:\n\n    {item['title']}\n\n"
            "Este é o jogo certo? (Mods de ETS2 devem ir para o Euro Truck Simulator 2, "
            "e não para outra linha da lista.)",
        ):
            return
        archive = filedialog.askopenfilename(
            title=f"Selecione o .ZIP ou .RAR com os mods/mapas de '{item['title']}'",
            filetypes=[("ZIP / RAR", "*.zip *.rar"), ("Todos os arquivos", "*.*")],
        )
        if not archive:
            return

        rar_exe = None
        if archive.lower().endswith(".rar"):
            rar_exe = find_winrar()
            if not rar_exe:
                rar_exe = filedialog.askopenfilename(
                    title="WinRAR/UnRAR/7-Zip não encontrado automaticamente — selecione o programa",
                    filetypes=EXE_FILETYPES,
                )
                if not rar_exe or not os.path.isfile(rar_exe):
                    return
        elif not zipfile.is_zipfile(archive):
            messagebox.showwarning("Arquivo inválido", "Escolha um arquivo .ZIP ou .RAR.")
            return

        self.start_worker(self._worker_import_mods, (item, archive, rar_exe), indeterminate=True)

    def _worker_import_mods(self, item, archive, rar_exe):
        tmp_dir = os.path.join(DIR_SAVEDATA, ".tmp_import_" + item["slug"])
        try:
            shutil.rmtree(tmp_dir, ignore_errors=True)
            os.makedirs(tmp_dir, exist_ok=True)
            self.after(0, lambda: self.status_lbl.config(text="Extraindo mods e mapas..."))

            if rar_exe:
                exe_name = os.path.basename(rar_exe).lower()
                out = tmp_dir if tmp_dir.endswith(os.sep) else tmp_dir + os.sep
                if exe_name.startswith("7z"):
                    cmd = [rar_exe, "x", "-y", f"-o{tmp_dir}", archive]
                elif "winrar" in exe_name:
                    cmd = [rar_exe, "x", "-y", archive, out]
                else:
                    cmd = [rar_exe, "x", "-o+", archive, out]
                self.active_proc = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
                _, err = self.active_proc.communicate()
                rc = self.active_proc.returncode
                self.active_proc = None
                if self.cancel_event.is_set():
                    raise InterruptedError("Importação cancelada pelo usuário.")
                if rc != 0:
                    raise RuntimeError(err.decode("utf-8", errors="ignore").strip() or f"Código de saída {rc}")
            else:
                with zipfile.ZipFile(archive) as zf:
                    zf.extractall(tmp_dir)

            is_ats = "american" in item.get("title", "").lower()
            game_folder = "American Truck Simulator" if is_ats else "Euro Truck Simulator 2"
            base = os.path.join(DIR_SAVEDATA, item["slug"])
            if item.get("save_mode") == "homedir":
                base = os.path.join(base, game_folder)
            os.makedirs(base, exist_ok=True)

            # Descobre onde estão as pastas "mod" / "Euro Truck Simulator 2" dentro do pacote
            root = tmp_dir
            for _ in range(3):
                names = {n.lower(): n for n in os.listdir(root)}
                if game_folder.lower() in names or "mod" in names:
                    break
                dirs = [n for n in names.values() if os.path.isdir(os.path.join(root, n))]
                if len(names) == 1 and len(dirs) == 1:
                    root = os.path.join(root, dirs[0])
                else:
                    break
            names = {n.lower(): n for n in os.listdir(root)}

            if game_folder.lower() in names:
                src, dst = os.path.join(root, names[game_folder.lower()]), base
                if item.get("save_mode") == "homedir":
                    dst = base
                self._merge_dir(src, dst)
            elif "mod" in names:
                self._merge_dir(os.path.join(root, names["mod"]), os.path.join(base, "mod"))
            else:
                self._merge_dir(root, os.path.join(base, "mod"))

            count = sum(len(f) for _, _, f in os.walk(os.path.join(base, "mod"))) if os.path.isdir(os.path.join(base, "mod")) else 0
            shutil.rmtree(tmp_dir, ignore_errors=True)
            self.after(0, self._finish_worker, True, f"Mods importados para {os.path.join(base, 'mod')} ({count} arquivo(s) na pasta mod).")
        except Exception as exc:
            self.active_proc = None
            shutil.rmtree(tmp_dir, ignore_errors=True)
            self.after(0, self._finish_worker, False, f"Falha ao importar mods: {exc}")

    @staticmethod
    def _merge_dir(src, dst):
        os.makedirs(dst, exist_ok=True)
        for root, _, files in os.walk(src):
            rel = os.path.relpath(root, src)
            out_dir = dst if rel == "." else os.path.join(dst, rel)
            os.makedirs(out_dir, exist_ok=True)
            for f in files:
                shutil.copy2(os.path.join(root, f), os.path.join(out_dir, f))

    def backup_save(self):
        sel = self.listbox.curselection()
        if not sel:
            messagebox.showinfo("Selecione um jogo", "Escolha um jogo para fazer backup dos saves.")
            return
        item = self.catalog[sel[0]]
        save_dir = os.path.join(DIR_SAVEDATA, item["slug"])
        if not os.path.exists(save_dir) or not os.listdir(save_dir):
            messagebox.showwarning("Sem saves", "Ainda não há arquivos salvos na pasta SaveData deste jogo.")
            return

        stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        zip_name = f"save_{item['slug']}_{stamp}.zip"
        zip_out = os.path.join(DIR_BACKUPS, zip_name)

        with zipfile.ZipFile(zip_out, "w", zipfile.ZIP_DEFLATED) as zf:
            for root, _, files in os.walk(save_dir):
                for fname in files:
                    full_p = os.path.join(root, fname)
                    arc_p = os.path.relpath(full_p, save_dir)
                    zf.write(full_p, arc_p)

        self.refresh_list()
        messagebox.showinfo("Backup concluído", f"Backup salvo em:\n{zip_out}")

    def edit_game(self):
        sel = self.listbox.curselection()
        if not sel:
            messagebox.showinfo("Selecione um jogo", "Escolha um jogo na lista para editar.")
            return

        idx = sel[0]
        item = self.catalog[idx]
        g_bytes, s_bytes, total_bytes = self.get_game_footprint(item)

        win = tk.Toplevel(self)
        win.title(f"Editar — {item['title']}")
        win.geometry("500x400")
        win.configure(bg="#1e232d")
        win.resizable(False, False)
        win.transient(self)
        win.grab_set()

        pad = {"padx": 16, "pady": 6}

        tk.Label(
            win,
            text=f"Espaço ocupado: {fmt_bytes(total_bytes)} (Jogo: {fmt_bytes(g_bytes)} • Saves: {fmt_bytes(s_bytes)})",
            font=(UI_FONT, 9),
            fg="#93c5fd",
            bg="#1e232d",
        ).pack(anchor="w", padx=16, pady=(12, 4))

        tk.Label(win, text="Nome do jogo:", font=(UI_FONT, 9, "bold"), fg="#e5e7eb", bg="#1e232d").pack(anchor="w", **pad)
        entry_title = tk.Entry(win, font=(UI_FONT, 10), bg="#14171d", fg="#ffffff", insertbackground="#ffffff", relief="flat")
        entry_title.insert(0, item.get("title", ""))
        entry_title.pack(fill="x", padx=16)

        save_var = tk.BooleanVar(value=item.get("save_to_usb", True))
        tk.Checkbutton(
            win, text="Guardar todo o progresso deste jogo no pendrive", variable=save_var,
            font=(UI_FONT, 10, "bold"), fg="#e5e7eb", bg="#1e232d", selectcolor="#14171d",
            activebackground="#1e232d", activeforeground="#ffffff",
        ).pack(anchor="w", padx=16, pady=(8, 0))

        tk.Label(win, text="Modo de save no pendrive:", font=(UI_FONT, 9, "bold"), fg="#e5e7eb", bg="#1e232d").pack(anchor="w", **pad)
        mode_var = tk.StringVar(value=item.get("save_mode", "env"))
        mode_frame = tk.Frame(win, bg="#1e232d")
        mode_frame.pack(anchor="w", padx=16)
        tk.Radiobutton(
            mode_frame, text="env (Windows: USERPROFILE/APPDATA · Linux: HOME/XDG)", variable=mode_var, value="env",
            font=(UI_FONT, 9), fg="#e5e7eb", bg="#1e232d", selectcolor="#14171d", activebackground="#1e232d"
        ).pack(anchor="w")
        tk.Radiobutton(
            mode_frame, text="homedir (-homedir para ETS2 / ATS)", variable=mode_var, value="homedir",
            font=(UI_FONT, 9), fg="#e5e7eb", bg="#1e232d", selectcolor="#14171d", activebackground="#1e232d"
        ).pack(anchor="w")

        tk.Label(win, text="Argumentos extras de linha de comando:", font=(UI_FONT, 9, "bold"), fg="#e5e7eb", bg="#1e232d").pack(anchor="w", **pad)
        entry_args = tk.Entry(win, font=(UI_FONT, 10), bg="#14171d", fg="#ffffff", insertbackground="#ffffff", relief="flat")
        entry_args.insert(0, item.get("extra_args", ""))
        entry_args.pack(fill="x", padx=16)

        def save_changes():
            novo_nome = entry_title.get().strip()
            if not novo_nome:
                messagebox.showwarning("Nome obrigatório", "Informe um nome válido para o jogo.", parent=win)
                return

            novo_modo = mode_var.get()
            save_dir = os.path.join(DIR_SAVEDATA, item["slug"])
            os.makedirs(save_dir, exist_ok=True)
            if novo_modo == "env" and save_var.get():
                prepare_env_dirs(save_dir)

            item["title"] = novo_nome
            item["save_mode"] = novo_modo
            item["save_to_usb"] = bool(save_var.get())
            item["extra_args"] = entry_args.get().strip()
            self.save_catalog()
            self.refresh_list()
            self.status_lbl.config(text=f"Configuração salva para '{novo_nome}'.")
            win.destroy()

        btn_row = tk.Frame(win, bg="#1e232d")
        btn_row.pack(fill="x", padx=16, pady=14)
        tk.Button(
            btn_row, text="Cancelar", font=(UI_FONT, 9), bg="#374151", fg="#ffffff",
            relief="flat", padx=12, pady=5, cursor="hand2", command=win.destroy
        ).pack(side="right", padx=(6, 0))
        tk.Button(
            btn_row, text="Salvar alterações", font=(UI_FONT, 9, "bold"), bg="#16a34a", fg="#ffffff",
            relief="flat", padx=12, pady=5, cursor="hand2", command=save_changes
        ).pack(side="right")

    def request_cancel(self):
        if self.busy:
            self.cancel_event.set()
            if self.active_proc and self.active_proc.poll() is None:
                try:
                    self.active_proc.terminate()
                except Exception:
                    pass
            self.status_lbl.config(text="Cancelando operação e limpando arquivos parciais...")

    def validate_target(self, total_bytes, oversized_files):
        self.fs_type = get_filesystem(USB_ROOT)
        if self.fs_type == "FAT32" and oversized_files:
            sample = "\n".join(f"• {p} ({fmt_bytes(s)})" for p, s in oversized_files[:5])
            messagebox.showerror(
                "Incompatível com FAT32 (> 4 GiB)",
                f"A unidade {USB_ROOT} está em FAT32 e não aceita arquivos >= 4 GiB.\n\n"
                f"Arquivos detectados:\n{sample}\n\n"
                "Formate o pendrive para exFAT ou NTFS (faça backup antes).",
            )
            return False

        free_bytes = shutil.disk_usage(USB_ROOT).free
        if free_bytes < total_bytes + SAFETY_MARGIN_BYTES:
            messagebox.showerror(
                "Espaço insuficiente",
                f"Necessário: {fmt_bytes(total_bytes)} + {fmt_bytes(SAFETY_MARGIN_BYTES)} margem\n"
                f"Disponível em {USB_ROOT}: {fmt_bytes(free_bytes)}",
            )
            return False
        return True

    def ask_save_settings(self):
        """Pergunta se o progresso deve ficar no pendrive e como redirecionar os saves."""
        save_to_usb = messagebox.askyesno(
            "Salvar progresso no pendrive",
            "Guardar TODO o progresso deste jogo no pendrive?\n\n"
            "• Sim: saves e configurações ficam na pasta SaveData do pendrive e acompanham você em qualquer computador.\n"
            "• Não: o jogo salva no próprio computador, como de costume.",
        )
        use_homedir = False
        if save_to_usb:
            use_homedir = messagebox.askyesno(
                "Modo de Salvamento",
                "O jogo aceita o parâmetro '-homedir' para saves (ex.: Euro Truck Simulator 2)?\n\n"
                "• Sim: usa '-homedir <pasta_no_pendrive>'.\n"
                "• Não: redireciona as pastas de usuário (Windows: USERPROFILE/APPDATA; Linux: HOME/XDG) para o pendrive.",
            )
        extra_args = simpledialog.askstring(
            "Argumentos adicionais (opcional)",
            "Parâmetros extras de linha de comando (deixe em branco se não precisar):",
            initialvalue="",
        )
        return {
            "save_to_usb": bool(save_to_usb),
            "save_mode": "homedir" if use_homedir else "env",
            "extra_args": (extra_args or "").strip(),
        }

    def prompt_game_metadata(self, default_name, search_root):
        exe_path = filedialog.askopenfilename(
            initialdir=search_root,
            title="Selecione o executável principal do jogo (.exe, .sh, AppImage...)",
            filetypes=EXE_FILETYPES,
        )
        if not exe_path:
            return None

        title = simpledialog.askstring("Nome no Hub", "Nome do jogo:", initialvalue=default_name)
        if not title:
            return None

        opts = self.ask_save_settings()

        return {"exe_path": exe_path, "title": title.strip(), **opts}

    def install_from_folder(self):
        if self.busy:
            return
        src_dir = filedialog.askdirectory(title="Selecione a pasta do jogo no PC")
        if not src_dir:
            return

        meta = self.prompt_game_metadata(os.path.basename(src_dir), src_dir)
        if not meta:
            return

        slug = slugify(meta["title"])
        dest_dir = os.path.join(DIR_GAMES, slug)
        if os.path.exists(dest_dir):
            messagebox.showwarning("Já existe", f"Já existe um jogo na pasta '{slug}'.")
            return

        entries, total_bytes, oversized = inspect_folder(src_dir)
        if not self.validate_target(total_bytes, oversized):
            return

        rel_exe = os.path.relpath(meta["exe_path"], src_dir)
        self.pending_import = {"slug": slug, "title": meta["title"], "save_to_usb": meta.get("save_to_usb", True), "save_mode": meta.get("save_mode", "env")}
        self.start_worker(
            self._worker_copy_folder,
            (src_dir, dest_dir, entries, total_bytes, meta, slug, rel_exe),
            indeterminate=False,
        )

    def install_from_zip(self):
        if self.busy:
            return
        zip_path = filedialog.askopenfilename(
            title="Selecione o pacote .ZIP do jogo",
            filetypes=[("Arquivos ZIP", "*.zip")],
        )
        if not zip_path:
            return

        base_name = os.path.splitext(os.path.basename(zip_path))[0]
        title = simpledialog.askstring("Nome no Hub", "Nome do jogo:", initialvalue=base_name)
        if not title:
            return

        opts = self.ask_save_settings()

        slug = slugify(title.strip())
        dest_dir = os.path.join(DIR_GAMES, slug)
        if os.path.exists(dest_dir):
            messagebox.showwarning("Já existe", f"Já existe um jogo na pasta '{slug}'.")
            return

        entries, total_bytes, oversized = inspect_zip(zip_path)
        if not self.validate_target(total_bytes, oversized):
            return

        meta = {"title": title.strip(), **opts}
        self.pending_import = {"slug": slug, "title": meta["title"], "save_to_usb": meta.get("save_to_usb", True), "save_mode": meta.get("save_mode", "env")}
        self.start_worker(
            self._worker_extract_zip,
            (zip_path, dest_dir, entries, total_bytes, meta, slug),
            indeterminate=False,
        )

    def install_from_rar(self):
        if self.busy:
            return

        rar_exe = find_winrar()
        if not rar_exe:
            rar_exe = filedialog.askopenfilename(
                title="WinRAR/UnRAR/7-Zip não encontrado automaticamente — selecione o programa",
                filetypes=EXE_FILETYPES,
            )
            if not rar_exe or not os.path.isfile(rar_exe):
                return

        rar_path = filedialog.askopenfilename(
            title="Selecione o arquivo .RAR do jogo (ou a parte .part1.rar)",
            filetypes=[("Arquivos RAR", "*.rar"), ("Todos os arquivos", "*.*")],
        )
        if not rar_path:
            return

        base_name = os.path.splitext(os.path.basename(rar_path))[0]
        title = simpledialog.askstring("Nome no Hub", "Nome do jogo:", initialvalue=base_name)
        if not title:
            return

        opts = self.ask_save_settings()

        slug = slugify(title.strip())
        dest_dir = os.path.join(DIR_GAMES, slug)
        if os.path.exists(dest_dir):
            messagebox.showwarning("Já existe", f"Já existe um jogo na pasta '{slug}'.")
            return

        est_bytes, oversized = inspect_rar_estimate(rar_path)
        if not self.validate_target(est_bytes, oversized):
            return

        meta = {"title": title.strip(), **opts}
        self.pending_import = {"slug": slug, "title": meta["title"], "save_to_usb": meta.get("save_to_usb", True), "save_mode": meta.get("save_mode", "env")}
        self.start_worker(
            self._worker_extract_rar,
            (rar_exe, rar_path, dest_dir, meta, slug),
            indeterminate=True,
        )

    def start_worker(self, target_fn, args, indeterminate=False):
        self.busy = True
        self.cancel_event.clear()
        self.btn_cancel.config(state="normal", cursor="hand2")
        if indeterminate:
            self.progress.config(mode="indeterminate")
            self.progress.start(12)
        else:
            self.progress.config(mode="determinate", value=0)
        threading.Thread(target=target_fn, args=args, daemon=True).start()

    def _worker_copy_folder(self, src_dir, dest_dir, entries, total_bytes, meta, slug, rel_exe):
        copied = 0
        chunk = 65536
        try:
            os.makedirs(dest_dir, exist_ok=True)
            os.makedirs(os.path.join(DIR_SAVEDATA, slug), exist_ok=True)
            for rel, _ in entries:
                if self.cancel_event.is_set():
                    shutil.rmtree(dest_dir, ignore_errors=True)
                    self.after(0, self._finish_worker, False, "Instalação cancelada pelo usuário.")
                    return
                src_f = os.path.join(src_dir, rel)
                dst_f = os.path.join(dest_dir, rel)
                os.makedirs(os.path.dirname(dst_f), exist_ok=True)
                with open(src_f, "rb") as fin, open(dst_f, "wb") as fout:
                    while True:
                        if self.cancel_event.is_set():
                            raise InterruptedError("Cancelado durante gravação.")
                        buf = fin.read(chunk)
                        if not buf:
                            break
                        fout.write(buf)
                        copied += len(buf)
                        pct = (copied / total_bytes * 100) if total_bytes else 100
                        msg = f"Copiando {meta['title']}: {pct:.1f}% ({fmt_bytes(copied)} / {fmt_bytes(total_bytes)})"
                        self.after(0, self._update_progress, pct, msg)

            self.catalog.append({
                "title": meta["title"],
                "slug": slug,
                "rel_exe": rel_exe,
                "save_mode": meta["save_mode"],
                "extra_args": meta["extra_args"],
                "save_to_usb": meta.get("save_to_usb", True),
            })
            self.save_catalog()
            self.after(0, self._finish_worker, True, f"'{meta['title']}' instalado no pendrive.")
        except Exception as exc:
            shutil.rmtree(dest_dir, ignore_errors=True)
            self.after(0, self._finish_worker, False, f"Erro/Cancelamento: {exc}")

    def _worker_extract_zip(self, zip_path, dest_dir, entries, total_bytes, meta, slug):
        extracted = 0
        chunk = 65536
        try:
            os.makedirs(dest_dir, exist_ok=True)
            os.makedirs(os.path.join(DIR_SAVEDATA, slug), exist_ok=True)
            with zipfile.ZipFile(zip_path, "r") as zf:
                for member_name, _ in entries:
                    if self.cancel_event.is_set():
                        raise InterruptedError("Extração cancelada pelo usuário.")
                    out_path = os.path.realpath(os.path.join(dest_dir, member_name))
                    if not out_path.startswith(os.path.realpath(dest_dir) + os.sep):
                        raise ValueError(f"Caminho inválido no ZIP: {member_name}")
                    os.makedirs(os.path.dirname(out_path), exist_ok=True)
                    with zf.open(member_name, "r") as zfin, open(out_path, "wb") as fout:
                        while True:
                            if self.cancel_event.is_set():
                                raise InterruptedError("Extração cancelada.")
                            buf = zfin.read(chunk)
                            if not buf:
                                break
                            fout.write(buf)
                            extracted += len(buf)
                            pct = (extracted / total_bytes * 100) if total_bytes else 100
                            msg = f"Extraindo {meta['title']}: {pct:.1f}% ({fmt_bytes(extracted)} / {fmt_bytes(total_bytes)})"
                            self.after(0, self._update_progress, pct, msg)

            found_exe = find_main_executable(dest_dir)

            self.catalog.append({
                "title": meta["title"],
                "slug": slug,
                "rel_exe": found_exe,
                "save_mode": meta["save_mode"],
                "extra_args": meta["extra_args"],
                "save_to_usb": meta.get("save_to_usb", True),
            })
            self.save_catalog()
            self.after(0, self._finish_worker, True, f"'{meta['title']}' extraído para {slug}.")
        except Exception as exc:
            shutil.rmtree(dest_dir, ignore_errors=True)
            self.after(0, self._finish_worker, False, f"Falha na extração: {exc}")

    def _worker_extract_rar(self, rar_exe, rar_path, dest_dir, meta, slug):
        try:
            os.makedirs(dest_dir, exist_ok=True)
            os.makedirs(os.path.join(DIR_SAVEDATA, slug), exist_ok=True)
            self.after(0, lambda: self.status_lbl.config(text=f"Extraindo '{meta['title']}' via WinRAR/UnRAR..."))

            exe_name = os.path.basename(rar_exe).lower()
            target_out = dest_dir if dest_dir.endswith(os.sep) else dest_dir + os.sep
            if exe_name.startswith("7z"):
                cmd = [rar_exe, "x", "-y", f"-o{dest_dir}", rar_path]
            elif "winrar" in exe_name:
                cmd = [rar_exe, "x", "-y", rar_path, target_out]
            else:
                cmd = [rar_exe, "x", "-o+", rar_path, target_out]

            self.active_proc = subprocess.Popen(
                cmd,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.PIPE,
            )
            _, stderr_data = self.active_proc.communicate()
            rc = self.active_proc.returncode
            self.active_proc = None

            if self.cancel_event.is_set():
                shutil.rmtree(dest_dir, ignore_errors=True)
                self.after(0, self._finish_worker, False, "Extração .RAR cancelada pelo usuário.")
                return

            if rc != 0:
                err_txt = stderr_data.decode("utf-8", errors="ignore").strip() or f"Código de saída {rc}"
                raise RuntimeError(err_txt)

            found_exe = find_main_executable(dest_dir)

            self.catalog.append({
                "title": meta["title"],
                "slug": slug,
                "rel_exe": found_exe,
                "save_mode": meta["save_mode"],
                "extra_args": meta["extra_args"],
                "save_to_usb": meta.get("save_to_usb", True),
            })
            self.save_catalog()
            self.after(0, self._finish_worker, True, f"'{meta['title']}' extraído de .RAR para {slug}.")
        except Exception as exc:
            self.active_proc = None
            shutil.rmtree(dest_dir, ignore_errors=True)
            self.after(0, self._finish_worker, False, f"Falha ao extrair .RAR: {exc}")

    def _update_progress(self, pct, msg):
        self.progress["value"] = pct
        self.status_lbl.config(text=msg)

    def _finish_worker(self, ok, msg):
        self.busy = False
        self.active_proc = None
        self.btn_cancel.config(state="disabled", cursor="arrow")
        try:
            self.progress.stop()
        except Exception:
            pass
        self.progress.config(mode="determinate", value=100 if ok else 0)
        self.status_lbl.config(text=msg)
        self.refresh_list()
        if ok:
            messagebox.showinfo("Sucesso", msg)
            pend = getattr(self, "pending_import", None)
            self.pending_import = None
            if pend and pend.get("save_to_usb"):
                item = next((g for g in self.catalog if g.get("slug") == pend["slug"]), None)
                if item and messagebox.askyesno(
                    "Importar mods, mapas e saves?",
                    f"Quer levar agora para o pendrive os mods, mapas e saves que '{pend['title']}' já tem neste computador?\n\n"
                    "Ex.: a pasta 'Documentos/Euro Truck Simulator 2' (com a subpasta 'mod', perfis e saves).\n\n"
                    "Mods do Steam Workshop ficam em outro lugar: copie os arquivos .scs para a subpasta 'mod'.\n\n"
                    "Mods/mapas ainda em .ZIP ou .RAR: use depois o botão 'Importar Mods (ZIP/RAR)'.\n"
                    "Você também pode importar a pasta depois, pelo botão 'Importar Save'.",
                ):
                    self.import_save(item)
        else:
            messagebox.showwarning("Aviso", msg)

    def launch_game(self):
        sel = self.listbox.curselection()
        if not sel:
            messagebox.showinfo("Selecione um jogo", "Escolha um jogo da lista para iniciar.")
            return

        idx = sel[0]
        item = self.catalog[idx]
        game_dir = os.path.join(DIR_GAMES, item["slug"])
        rel_exe = item.get("rel_exe", "").replace("\\", "/")
        exe_full = os.path.normpath(os.path.join(game_dir, rel_exe)) if rel_exe else ""

        if not exe_full or not os.path.isfile(exe_full):
            picked = filedialog.askopenfilename(
                initialdir=game_dir,
                title=f"Localize o executável de {item['title']}",
                filetypes=EXE_FILETYPES,
            )
            if not picked:
                return
            item["rel_exe"] = os.path.relpath(picked, game_dir)
            self.save_catalog()
            self.refresh_list()
            exe_full = picked

        save_to_usb = item.get("save_to_usb", True)
        save_dir = os.path.join(DIR_SAVEDATA, item["slug"])
        env = os.environ.copy()
        extra_args = item.get("extra_args", "").strip().split()

        is_windows_exe = exe_full.lower().endswith((".exe", ".bat", ".cmd"))
        use_wine = IS_LINUX and is_windows_exe

        # Montagem do comando de execução
        if use_wine:
            wine = find_wine()
            if not wine:
                messagebox.showerror(
                    "Wine não encontrado",
                    "Este jogo é de Windows. Para jogar no Linux, instale o Wine "
                    "(ex.: sudo apt install wine) e tente de novo.\n\n"
                    "Se o jogo tiver versão nativa para Linux, use-a no lugar do .exe.",
                )
                return
            cmd = [wine, exe_full]
        elif IS_LINUX and exe_full.lower().endswith(".sh"):
            cmd = ["bash", exe_full]
        else:
            cmd = [exe_full]
            if IS_LINUX and not os.access(exe_full, os.X_OK):
                try:
                    os.chmod(exe_full, 0o755)
                except OSError:
                    pass
                if not os.access(exe_full, os.X_OK):
                    messagebox.showerror(
                        "Não foi possível executar",
                        "O pendrive não permite executar este arquivo (pode estar montado sem permissão de execução).\n\n"
                        "Remonte o pendrive com permissão de execução, ou use um jogo .sh / .exe (via Wine).",
                    )
                    return

        # Redirecionamento do progresso para o pendrive
        if save_to_usb:
            os.makedirs(save_dir, exist_ok=True)
            if item.get("save_mode") == "homedir":
                cmd.extend(["-homedir", to_wine_path(save_dir) if use_wine else save_dir])
            else:
                prepare_env_dirs(save_dir)
                roaming = os.path.join(save_dir, "AppData", "Roaming")
                local = os.path.join(save_dir, "AppData", "Local")
                if IS_LINUX:
                    # O Linux precisa continuar achando a tela e o áudio do usuário original.
                    real_home = os.path.expanduser("~")
                    xauth = os.path.join(real_home, ".Xauthority")
                    if "XAUTHORITY" not in env and os.path.isfile(xauth):
                        env["XAUTHORITY"] = xauth
                    env["HOME"] = save_dir
                    env["XDG_DATA_HOME"] = os.path.join(save_dir, ".local", "share")
                    env["XDG_CONFIG_HOME"] = os.path.join(save_dir, ".config")
                    if use_wine:
                        prefix = os.path.join(save_dir, "wineprefix")
                        if not os.path.isdir(prefix) and not supports_symlinks(save_dir):
                            if not messagebox.askyesno(
                                "Formato do pendrive",
                                "Para guardar o progresso de um jogo de Windows no pendrive, o Wine cria um "
                                "perfil que usa links simbólicos, e este pendrive (FAT32/exFAT) não os aceita. "
                                "O jogo pode falhar ao abrir.\n\n"
                                "Formatos recomendados no Linux: NTFS ou ext4.\n\nTentar mesmo assim?",
                            ):
                                return
                        os.makedirs(prefix, exist_ok=True)
                        env["WINEPREFIX"] = prefix
                else:
                    env["USERPROFILE"] = save_dir
                    env["HOME"] = save_dir
                    env["APPDATA"] = roaming
                    env["LOCALAPPDATA"] = local

        cmd.extend(extra_args)

        try:
            subprocess.Popen(cmd, cwd=os.path.dirname(exe_full), env=env)
        except OSError as exc:
            messagebox.showerror("Falha ao iniciar", f"Não foi possível iniciar o jogo:\n{exc}")
            return

        where = os.path.join("SaveData", item["slug"]) if save_to_usb else "este computador"
        self.status_lbl.config(text=f"Iniciado: {item['title']} (progresso em {where})")

    def remove_game(self):
        sel = self.listbox.curselection()
        if not sel:
            return
        idx = sel[0]
        item = self.catalog[idx]
        if not messagebox.askyesno("Confirmar remoção", f"Apagar '{item['title']}' e tudo o que foi importado para ele "
            "(saves, perfis, mods e mapas em SaveData)? Isso não pode ser desfeito."):
            return
        shutil.rmtree(os.path.join(DIR_GAMES, item["slug"]), ignore_errors=True)
        shutil.rmtree(os.path.join(DIR_SAVEDATA, item["slug"]), ignore_errors=True)
        self.catalog.pop(idx)
        self.save_catalog()
        self.refresh_list()
        self.progress["value"] = 0
        self.status_lbl.config(text=f"Removido: {item['title']}")


if __name__ == "__main__":
    try:
        app = USBGamePlatform()
        app.mainloop()
    except Exception:
        import traceback
        err = traceback.format_exc()
        print(err)
        try:
            with open(os.path.join(USB_ROOT, "hub_erro.log"), "w", encoding="utf-8") as fh:
                fh.write(err)
            print("O erro acima foi salvo em hub_erro.log, na raiz do pendrive.")
        except OSError:
            pass
        sys.exit(1)