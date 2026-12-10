#!/usr/bin/env python3
"""One map per flow (docs/architecture/flows/*.svg), in the same style as v1.svg: only the boxes the
flow touches, arrows numbered in order. The flows below are the example to replace.
Run: docs/architecture/render.sh"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from draw import box, arrow, svg  # also redraws v1, unchanged

OUT = os.path.join(os.path.dirname(__file__), "flows")
os.makedirs(OUT, exist_ok=True)
def save(name, w, h, title, sub, parts):
    open(os.path.join(OUT, name + ".svg"), "w").write(svg(w, h, title, sub, "".join(parts)))

ui = lambda x, y, cap=None: box(x, y, "Interface", "React", "indigo", cap, icons=("monitor",), kind="part")
rust = lambda x, y, cap=None: box(x, y, "Núcleo Rust", "comandos Tauri", "indigo", cap, icons=("terminal",), kind="part")
sqlite = lambda x, y, cap=None: box(x, y, "SQLite", "no aparelho", "red", cap, icons=("database",))

# 1. busca
save("1-busca", 1580, 480, "Fluxo 1 · Buscar e adicionar um jogo", "A chave da Twitch fica só no Worker: nem o frontend nem o .exe guardam segredo.", [
    box(40, 180, "Jogador", "Ctrl+K", "slate", icons=("user",)), ui(460, 180), rust(880, 180),
    box(1300, 60, "Worker", "Cloudflare", "indigo", "cache 24 h", icons=("cloudflare",)), box(1300, 300, "Capas", "arquivos locais", "green", icons=("folder",)),
    sqlite(460, 380),
    arrow([(260, 212), (460, 212)], "1. digita o nome", flow="busca"),
    arrow([(680, 212), (880, 212)], "2. invoke search", flow="busca"),
    arrow([(990, 180), (990, 92), (1300, 92)], "3. POST /search → IGDB", at=0.6, flow="busca"),
    arrow([(1300, 124), (1060, 124), (1060, 180)], "4. até 20 jogos", at=0.4, flow="busca"),
    arrow([(990, 244), (990, 332), (1300, 332)], "6. baixa a capa", at=0.6, flow="local"),
    arrow([(570, 244), (570, 380)], "5. grava o jogo", flow="local"),
])

# 2. sync
save("2-sync", 1160, 460, "Fluxo 2 · Sincronizar entre aparelhos", "Funciona offline: cada mudança vai para uma fila e sobe quando houver internet.", [
    ui(40, 80), sqlite(460, 80, "+ fila de saída (outbox)"),
    box(460, 300, "Sync", "sync.ts", "indigo", icons=("workflow",), kind="part"), box(880, 300, "Supabase", "Auth · Postgres", "red", "RLS por usuário", icons=("database",)),
    arrow([(260, 112), (460, 112)], "1. salva a mudança", flow="local"),
    arrow([(665, 144), (665, 300)], "2. lê a fila · 5. aplica", flow="sync"),
    arrow([(680, 316), (880, 316)], "3. push_changes", flow="sync"),
    arrow([(880, 348), (680, 348)], "4. pull do que mudou", flow="sync"),
])

# 3. release
save("3-release", 1580, 300, "Fluxo 3 · Publicar uma versão", "Só sai release quando a versão do tauri.conf.json ainda não tem tag.", [
    box(40, 120, "Push na main", "npm run bump", "slate", icons=("github",)),
    box(460, 120, "GitHub Actions", "Windows + Android", "slate", icons=("workflow",), kind="api"),
    box(880, 120, "SignPath", "assina o instalador", "slate", icons=("shield",), kind="api"),
    box(1300, 120, "GitHub Releases", ".exe · .apk", "green", "o app avisa e atualiza", icons=("folder",)),
    arrow([(260, 152), (460, 152)], "1. dispara", flow="release"),
    arrow([(680, 152), (880, 152)], "2. compila", flow="release"),
    arrow([(1100, 152), (1300, 152)], "3. publica", flow="release"),
])
print("flows ok")
