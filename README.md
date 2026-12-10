<p align="center"><img src="docs/assets/banner.png" alt="Game Organizer: seus jogos, metas e zerados, no PC e no celular" width="100%"></p>

Aplicativo desktop (Windows) com visual estilo Notion para organizar seus jogos: o que está **jogando**, o que está **pra zerar** e o que já foi **zerado**, com categorias livres (Indies, Co-op, Favoritos...) e **metas** com prazo.

Tudo fica salvo localmente num banco SQLite. Nenhum dado ou chave vai para a nuvem ou para o repositório.

<p align="center"><img src="docs/assets/hld-light.png" alt="Visão geral: o app Tauri no Windows e no Android guarda tudo num SQLite local, busca jogos no IGDB por um Worker e sincroniza opcionalmente com o Supabase" width="720"></p>

Mapas detalhados e um por fluxo em [ARCHITECTURE.md](ARCHITECTURE.md).

Licença [MIT](LICENSE) · [Code signing policy](#code-signing-policy) · [Privacidade](#privacidade)

## Funcionalidades

- Biblioteca com três visualizações: **tabela** (edição direto na célula), **board** kanban (arraste para mudar o status) e **galeria** de capas.
- Busca de jogos no **IGDB** (base da Twitch) com `Ctrl+K`, sem precisar cadastrar chave: capa, ano, gêneros e plataformas preenchidos automaticamente. Com a busca vazia, aparecem jogos populares. Também dá para adicionar jogos manualmente.
- Jogos zerados guardam o **ano** em que foram zerados; as datas exatas de início e fim são opcionais. Na lista aparece a data enquanto ainda é o mesmo ano e depois só o ano (ex.: "2026"); a data completa fica na página do jogo.
- Nota da crítica (selo no estilo Metacritic na capa) e tempo médio para zerar, puxados do IGDB em segundo plano.
- Categorias automáticas a partir das palavras-chave do IGDB: Soulslike, Metroidvania, Roguelike, Cozy, JRPG, Survival horror, Mundo aberto e mais (regras em [`src/lib/auto-categories.ts`](src/lib/auto-categories.ts)). Pode ser desligado na tela de Categorias.
- Categorias com cores, filtros por categoria e plataforma, e categorização automática pelos gêneros do IGDB (ex.: todos os jogos "Indie" viram "Indies").
- Página de cada jogo com status, nota (1 a 5 estrelas), horas, datas de início e de quando zerou, e anotações em texto rico.
- Metas:
  - "zerar até" um ano em cada jogo "Pra zerar" (este ano, ano que vem...), escolhido ao adicionar, na tag de status ou na página do jogo, com o progresso de cada ano na tela de Metas;
  - zerar um jogo até uma data (ex.: até 15/03/2026);
  - zerar um jogo em um ano (ex.: em 2026);
  - zerar N jogos em um ano ou período, opcionalmente de uma categoria (ex.: 5 indies em 2026), com ritmo necessário por mês.
- Estatísticas: zerados por mês, por categoria, por plataforma, horas e notas.
- Status extras: **Lista de desejos** e **Abandonado**, além de Jogando, Pra zerar e Zerado.
- **Sessões de jogo** na página de cada jogo (data, duração e anotação); o tempo é somado às horas jogadas.
- **O que jogar agora?**: sugere um jogo da lista "Pra zerar" levando em conta prazos, metas, nota da crítica e duração, com sorteio e filtros.
- **Retrospectiva do ano**: zerados em ordem, horas, mês mais produtivo, favorito, categoria, gênero e plataforma do ano, metas cumpridas.
- **Lembretes de metas** por notificação do Windows (no máximo um por dia), que podem ser desligados na tela de Metas.
- Edição em massa na tabela: selecione vários jogos para mudar status, categorias e plataforma ou remover.
- Botão **Atualizar biblioteca**: busca de novo no IGDB a nota, o tempo para zerar e as categorias automáticas de todos os jogos.
- Capas salvas no computador, para aparecerem mesmo sem internet.
- Exportar e importar a lista de jogos em CSV (Configurações). Só a coluna `nome` é obrigatória na importação; `status`, `ano`, `plataforma`, `nota` e `horas` são opcionais. Cada jogo importado é buscado no IGDB, cerca de 2 por segundo para respeitar o limite da API.
- Conta opcional (Supabase): login por e-mail e senha e sincronização local-first (funciona offline; com internet sobe e desce as mudanças).
- Backup e restauração em JSON (sem as chaves de API).
- Tema claro e escuro.

## Stack

Tauri 2 (Rust) + React 19 + TypeScript + Vite, Tailwind CSS 4 com componentes no estilo shadcn/ui, TanStack Query e Table, dnd-kit, Tiptap, Recharts e SQLite via `tauri-plugin-sql`.

## Download

Baixe o instalador mais recente na página de [Releases](https://github.com/JesusGabriel4002/Game-Organizer/releases/latest):

- `Game.Organizer_X.Y.Z_x64-setup.exe`: o instalador.

Se o Windows SmartScreen avisar na primeira execução, clique em **Mais informações** e depois em **Executar assim mesmo**. O aviso aparece enquanto o instalador não tiver assinatura digital (veja [Code signing policy](#code-signing-policy)).

**Desinstalar:** Configurações do Windows → Aplicativos → Aplicativos instalados → Game Organizer → Desinstalar. Seus dados ficam em `%APPDATA%\com.gameorganizer.app`; apague essa pasta se quiser remover tudo.

## Pré-requisitos para desenvolver (Windows)

- [Node.js](https://nodejs.org) 20+
- [Rust](https://rustup.rs) (`winget install Rustlang.Rustup`)
- Visual Studio Build Tools com "Desenvolvimento para desktop com C++" (`winget install Microsoft.VisualStudio.2022.BuildTools --override "--add Microsoft.VisualStudio.Workload.VCTools --includeRecommended --passive"`)
- WebView2 (já vem no Windows 10/11)

## Rodando

```bash
npm install
npm run tauri dev     # abre o app em modo desenvolvimento
npm run tauri build   # gera os instaladores localmente
```

O build local gera:

| Arquivo | Caminho |
| --- | --- |
| Instalador | `src-tauri/target/release/bundle/nsis/Game Organizer_X.Y.Z_x64-setup.exe` |
| Executável sem instalação | `src-tauri/target/release/game-organizer.exe` |

A pasta `target/` está no `.gitignore`, então os compilados não vão para o repositório. Eles são distribuídos pelas Releases.

## Publicando uma nova versão

As releases são automáticas. Dois workflows rodam no GitHub Actions, num runner Windows:

- [`ci.yml`](.github/workflows/ci.yml) compila o app (frontend e Rust) a cada push e pull request, sem publicar nada. Serve para pegar erro de build antes de uma release.
- [`release.yml`](.github/workflows/release.yml) roda a cada push na `main`. Se a versão do `tauri.conf.json` ainda não tem tag, ele compila, cria a tag `vX.Y.Z` e publica a release com o instalador. Se a versão já foi publicada, não faz nada. Com a assinatura da SignPath configurada, o instalador é assinado antes de ser publicado (veja [Code signing policy](#code-signing-policy)).

Para soltar uma versão nova:

1. Atualize a versão nos três arquivos de uma vez (`package.json`, `src-tauri/tauri.conf.json` e `src-tauri/Cargo.toml`):

   ```bash
   npm run bump -- 0.4.0
   ```

2. Faça o commit e envie para a `main`:

   ```bash
   git commit -am "v0.4.0"
   git push origin main
   ```

3. Acompanhe a compilação na aba **Actions** do GitHub (leva uns 10 minutos). Com a assinatura ativa, aprove o pedido de assinatura no painel da SignPath quando ele aparecer; o workflow espera até 1 hora pela aprovação. Ao terminar, a release `v0.4.0` aparece em **Releases** com o instalador, e quem já tem o app recebe a atualização ao abrir.

Se a release falhar no passo de publicar com erro 403 ("Resource not accessible by integration"), o token do Actions não teve permissão para criar a tag. Isso acontece quando o commit também altera arquivos em `.github/workflows`. Nesse caso, envie a tag à mão (`git tag v0.4.0 && git push origin v0.4.0`) e a release sai pelo mesmo workflow.

Pushes na `main` sem mudar a versão só passam pela compilação de teste. Ainda dá para publicar enviando uma tag `v*` à mão, desde que ela bata com a versão dos arquivos. Para refazer uma release com problema, apague a release e a tag no GitHub (`gh release delete v0.4.0 --cleanup-tag`) e rode o workflow **Release** de novo pela aba Actions (botão *Run workflow*).

### Publicando manualmente (sem Actions)

```bash
npm run tauri build
gh release create v0.2.0 "src-tauri/target/release/bundle/nsis/Game Organizer_0.2.0_x64-setup.exe" --title "Game Organizer v0.2.0" --generate-notes
```

Builds manuais nunca são assinados: a SignPath só assina o que foi compilado pelo GitHub Actions.

## App Android

O mesmo código gera um APK para Android (arm64, que cobre praticamente todos os celulares atuais). O workflow [`android.yml`](.github/workflows/android.yml) compila o APK a cada push e o anexa à release junto com o instalador do Windows.

**Instalar:** baixe o `Game.Organizer_X.Y.Z_android-arm64.apk` da [página de Releases](https://github.com/JesusGabriel4002/Game-Organizer/releases/latest) no celular e abra. O Android pede para permitir instalar apps "de fontes desconhecidas" para o navegador ou o gerenciador de arquivos. Entre com a mesma conta do PC para ter a mesma biblioteca.

No celular não há atualização automática: quando sai uma versão nova, o app mostra um aviso com um botão que abre a página da release mais recente. Baixe e instale o APK de lá.

**Assinatura (recomendado):** sem uma chave própria, a CI gera um APK de *debug* com uma chave descartável, e cada versão nova exige desinstalar a anterior, o que apaga os dados locais. Para que as versões novas instalem por cima, crie uma chave uma única vez (precisa do Java/JDK instalado) e cadastre-a no GitHub:

1. Gere a chave, escolhendo uma senha:

   ```powershell
   keytool -genkey -v -keystore game-organizer.jks -keyalg RSA -keysize 2048 -validity 10000 -alias game-organizer
   ```

2. Copie o arquivo em base64:

   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("game-organizer.jks")) | Set-Clipboard
   ```

3. Em **Settings → Secrets and variables → Actions → Secrets**, crie `ANDROID_KEYSTORE_BASE64` (o texto copiado), `ANDROID_KEYSTORE_PASSWORD` (a senha) e `ANDROID_KEY_ALIAS` (`game-organizer`).

Guarde o `.jks` e a senha fora do repositório, num lugar seguro. Sem eles não dá para publicar atualizações que instalem por cima.

## Busca de jogos (IGDB)

A busca funciona sem configurar nada. O app consulta um servidor intermediário próprio, um Cloudflare Worker em [`worker/`](worker/), que guarda a chave da Twitch e repassa as buscas ao IGDB. O secret nunca fica no repositório nem dentro do `.exe`.

O app escolhe a fonte nesta ordem:

1. Chaves próprias salvas no arquivo `igdb.json` da pasta de configuração do app (a tela para cadastrá-las está desativada por enquanto).
2. Variáveis de ambiente `IGDB_CLIENT_ID` e `IGDB_CLIENT_SECRET` (útil em desenvolvimento, veja `.env.example`).
3. O servidor padrão, definido em `BUNDLED_PROXY_URL` em [`src-tauri/src/commands/igdb.rs`](src-tauri/src/commands/igdb.rs). Pode ser trocado em tempo de execução com a variável `IGDB_PROXY_URL`.

As chaves próprias ficam em `%APPDATA%\com.gameorganizer.app\igdb.json`, fora do repositório. Todas as chamadas são feitas pelo lado Rust, então nenhum segredo passa pelo frontend.

### Servidor de busca (Cloudflare Worker)

- Endpoint: `POST /search` com `{"query": "hollow knight"}`, que retorna até 20 jogos já no formato do app. Há também `GET /health`.
- Limite de 30 buscas por minuto por IP e cache de 24 horas por termo buscado.
- O plano grátis da Cloudflare permite 100 mil requisições por dia.

Para publicar o seu próprio Worker:

1. Crie um app em [dev.twitch.tv/console/apps](https://dev.twitch.tv/console/apps):
   - OAuth Redirect URL: `http://localhost`. O campo é obrigatório, mas o fluxo usado (client credentials) não faz redirecionamento.
   - Categoria: "Application Integration".
   - Gere um **Client Secret**. A Twitch exige verificação em duas etapas na conta para isso.
2. Faça o login, cadastre os secrets e publique:

   ```powershell
   cd worker
   npm install
   npx wrangler login
   npx wrangler secret put IGDB_CLIENT_ID
   npx wrangler secret put IGDB_CLIENT_SECRET
   npx wrangler deploy
   ```

   Se for o primeiro Worker da conta, a Cloudflare pede para registrar um subdomínio `workers.dev` no painel (Workers & Pages). Um subdomínio novo pode levar alguns minutos para ter certificado HTTPS.
3. Coloque a URL publicada em `BUNDLED_PROXY_URL`. A URL não é secreta e pode ir para o repositório.

Para trocar uma chave vazada, gere um novo secret na Twitch e rode `npx wrangler secret put IGDB_CLIENT_SECRET` de novo.

## Onde ficam os dados

| O quê | Onde |
| --- | --- |
| Banco SQLite | `%APPDATA%\com.gameorganizer.app\games.db` |
| Chaves próprias do IGDB (opcional) | `%APPDATA%\com.gameorganizer.app\igdb.json` |
| Chaves do servidor de busca | Secrets do Worker na Cloudflare |

O `.gitignore` bloqueia `.env`, `*.db`, `*.sqlite`, `igdb.json` e arquivos de backup, para nada pessoal ir parar no GitHub.

## Code signing policy

Free code signing provided by [SignPath.io](https://signpath.io), certificate by [SignPath Foundation](https://signpath.org).

- Committers and reviewers: [JesusGabriel4002](https://github.com/JesusGabriel4002)
- Approvers: [JesusGabriel4002](https://github.com/JesusGabriel4002)

Somente instaladores compilados pelo GitHub Actions a partir deste repositório são assinados, e cada release precisa de aprovação manual. Todos os membros do projeto usam autenticação em dois fatores no GitHub e na SignPath.

> Status: o cadastro na SignPath Foundation está em análise. Até ser aprovado, as releases são publicadas sem assinatura.

### Configurando a assinatura (mantenedores)

1. Leia as [condições da SignPath Foundation](https://signpath.org/terms) e envie o projeto pelo formulário em [signpath.org/apply](https://signpath.org/apply). Ative a verificação em duas etapas no GitHub antes.
2. Depois de aprovado, no painel da SignPath:
   - instale o **SignPath GitHub App** no repositório e vincule o *Trusted Build System* **GitHub.com** ao projeto;
   - crie a *Artifact Configuration* colando o conteúdo de [`.signpath/artifact-configuration.xml`](.signpath/artifact-configuration.xml);
   - crie a *Signing Policy* (por exemplo `release-signing`) e um usuário de CI com permissão de *submitter*, e gere o API token dele.
3. No GitHub, em **Settings → Secrets and variables → Actions**:
   - Secret `SIGNPATH_API_TOKEN`: o API token do usuário de CI;
   - Variable `SIGNPATH_ORGANIZATION_ID`: o ID da organização na SignPath;
   - Variables opcionais `SIGNPATH_PROJECT_SLUG` (padrão `Game-Organizer`) e `SIGNPATH_POLICY_SLUG` (padrão `release-signing`).

Com o secret e a variável cadastrados, a próxima tag `v*` já sai assinada. O SmartScreen ainda pode avisar nas primeiras versões assinadas, até o certificado acumular reputação, mas o aviso passa a mostrar "SignPath Foundation" como editor verificado.

## Privacidade

This program will not transfer any information to other networked systems unless specifically requested by the user or the person installing or operating it.

Na prática:

- Sem conta, jogos, categorias, metas e anotações ficam apenas no seu computador (`%APPDATA%\com.gameorganizer.app`).
- Com conta (opcional), uma cópia da biblioteca também fica no [Supabase](https://supabase.com) (Postgres + Auth), só acessível pela sua sessão. Valem a [política de privacidade do Supabase](https://supabase.com/privacy). A sessão fica no Gerenciador de Credenciais do Windows, não em texto puro.
- Quando você busca um jogo, o termo digitado é enviado ao servidor de busca do projeto (Cloudflare Worker), que consulta o [IGDB](https://www.igdb.com). Valem as políticas de privacidade da [Cloudflare](https://www.cloudflare.com/privacypolicy/) e da [Twitch/IGDB](https://www.twitch.tv/p/legal/privacy-notice/). O servidor não guarda nenhum dado pessoal; ele só mantém um cache de 24 horas dos resultados por termo buscado.
- As capas dos jogos são carregadas de `images.igdb.com`.
- Não há telemetria, anúncios nem rastreamento.

### Configurar o Supabase (conta e sync)

1. Crie um projeto no Supabase e ative login por e-mail/senha.
2. Rode o SQL de [`supabase/migrations/001_sync.sql`](supabase/migrations/001_sync.sql) e depois o de [`002_statuses_sessions.sql`](supabase/migrations/002_statuses_sessions.sql) no **SQL Editor**.
3. (Opcional) Faça o deploy de [`supabase/functions/delete-account`](supabase/functions/delete-account) para o botão "Excluir conta".
4. Defina `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no `.env` local e nas Variables do GitHub Actions. Nunca coloque a `service_role` no app.
5. Detalhes em [`supabase/README.md`](supabase/README.md).

## Estrutura

```
src/
  components/      UI base (shadcn), layout e componentes de jogo
  features/        library, categories, goals, stats, search (Ctrl+K), settings
  lib/             db.ts (SQLite), queries.ts (React Query), api.ts (comandos Tauri)
src-tauri/
  migrations/      SQL do banco
  src/commands/    igdb.rs (busca + token da Twitch), files.rs (backup)
worker/
  src/index.ts     servidor de busca (Cloudflare Worker) que guarda a chave do IGDB
scripts/
  bump-version.mjs atualiza a versão nos três arquivos de configuração
.github/workflows/
  release.yml      compila, assina (SignPath) e publica a release quando uma tag v* é enviada
.signpath/
  artifact-configuration.xml  o que a SignPath assina e quais metadados confere
```

## Próximos passos

- Sincronia em tempo real (Supabase Realtime) e app de celular.
- Importar a biblioteca da Steam.
- Tempo médio para zerar (HowLongToBeat) para avaliar se uma meta é realista.
- Notificações de prazo de metas e um sorteador de "o que jogar agora".
