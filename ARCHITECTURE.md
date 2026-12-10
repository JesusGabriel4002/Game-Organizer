# Arquitetura do Game Organizer

<img src="docs/architecture/v1.png" alt="Mapa do Game Organizer: no aparelho, a interface React e o núcleo Rust do app Tauri guardam jogos no SQLite e capas em arquivos; a busca passa por um Cloudflare Worker até o IGDB; a sincronização opcional vai ao Supabase; o instalador vem do GitHub Releases">

O app é local-first: tudo fica no SQLite do aparelho e funciona sem internet. A busca no IGDB passa por um Cloudflare Worker, que guarda a chave da Twitch. A conta no Supabase é opcional e só serve para sincronizar entre aparelhos.

## Fluxos

<img src="docs/architecture/flows/1-busca.png" alt="Fluxo 1: buscar e adicionar um jogo" width="760">

<img src="docs/architecture/flows/2-sync.png" alt="Fluxo 2: sincronizar entre aparelhos" width="760">

<img src="docs/architecture/flows/3-release.png" alt="Fluxo 3: publicar uma versão" width="760">

## Atualizando os mapas

Os mapas saem de scripts: `docs/architecture/draw.py` (mapa geral), `docs/architecture/draw_flows.py` (fluxos) e `docs/assets/build.py` (banner e visão geral do README). Mude o script e rode `docs/architecture/render.sh` (precisa de Python 3 e Google Chrome).
