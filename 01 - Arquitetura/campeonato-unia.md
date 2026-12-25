---
tipo: arquitetura
area: campeonato
status: ativo
tokens: medio
fonte:
  - app/page.tsx
  - app/admin/page.tsx
  - app/assistir/[partidaId]/page.tsx
  - app/api/**/route.ts
  - lib/data.ts
  - lib/classificacao.ts
  - lib/elos.ts
camada: fullstack
atualizado: 2026-12-25
tags: [nextjs, app-router, api-routes, react, mongodb]
---

> [!tldr] TL;DR
> Next.js 16 com App Router: landing e página de transmissão são Server Components; admin é Client Component. API Routes usam MongoDB/Mongoose e GridFS; regras de negócio ficam em `lib/data.ts` e elos em `lib/elos.ts`.

# Campeonato Unia — Arquitetura

## Camadas
- **Pública:** `app/page.tsx` (SSR, `force-dynamic`) com `HeroVideo` absoluto integrado por máscara CSS de transparência (direita no desktop, inferior no mobile), times/elos, classificação, agenda, playoffs e histórico.
- **Transmissão:** `app/assistir/[partidaId]/page.tsx` detecta YouTube/Twitch e monta vídeo + chat conforme a plataforma.
- **Admin:** `app/admin/page.tsx` (CSR) autentica via `/api/admin/login`; formulários multipart criam/editam times, jogadores/elos, logos e partidas.
- **Persistência:** API Routes + `lib/data.ts` + Mongoose/MongoDB Atlas; logos no GridFS. Fallback JSON local só quando não há `MONGODB_URI`.

## Rotas principais
| Método | Rota | Descrição |
|---|---|---|
| GET/POST | `/api/times` | Lista/cria times; `jogadores` aceita JSON `{nome, elo}[]` e formato legado por vírgulas |
| PUT/DELETE | `/api/times/[id]` | Edita/remove time, jogadores, elos e logo |
| GET/POST | `/api/partidas` | Lista/cria partidas |
| PUT/DELETE | `/api/partidas/[id]` | Edita/remove partida e resultado |
| POST | `/api/partidas/gerar-grupos` | Gera todos contra todos |
| GET | `/api/classificacao` | Classificação calculada |
| GET | `/api/chaveamento` | Playoffs reais ou preview com posições do grupo |
| POST | `/api/admin/login` | Valida senha da coleção `Admin` |
| GET | `/api/imagem/[id]` | Serve logo do GridFS |

## Regras de negócio
- **Grupos (MD2):** pontos por **mapa**: ganho 100, empatado (12×12) 50, perdido 25, perdido por WO 0 (2×0 = 200/50; 1×1 = 125/125). V e D são por **jogo** (quem ganhou mais mapas); E é por **mapa** empatado — um 1×1 não conta em nenhum dos três. A API exige ganhos + empatados = 2 e recusa WO > mapas perdidos. Desempate: mapas ganhos > rounds ganhos > vitórias > menos derrotas. Regra única em `lib/classificacao.ts` (funções puras), usada pela tabela, admin e geração de playoffs.
- **Tabela:** pública desde o início (parcial); a coluna STATUS só aparece com os grupos encerrados. Colunas: PTS, MAPAS, VR (rounds ganhos), DR (rounds perdidos), MR (ganhos − perdidos, só exibição), WO (mapas perdidos por WO), V, E, D.
- **Playoffs (MD3):** 1º×3º e 2º×4º; perdedores disputam 3º. Preview usa placeholders até todas as partidas dos grupos terminarem.
- **Elos:** cada jogador é `{ nome, elo }`; nicks antigos em string são normalizados como `indefinido`. Catálogo e arquivos em `lib/elos.ts`; ícones em `public/img/elos/`.
- **Detalhes do elo (por time):** campo `mostrarDetalhesElo` (padrão `true`; ausente = true). Checkbox no admin (criar/editar). Ligado: ícone + "Ouro 3"; desligado: só "Ouro" (`nomeEloSemNivel`). No PUT só é alterado se vier `mostrarDetalhesEloEnviado` (checkbox desmarcado não vai no FormData).

## Gotchas
- Campo novo no schema do `Time`: o hot reload mantém o modelo Mongoose antigo e o campo é descartado ao salvar. `models/Time.ts` recompila o modelo se `mostrarDetalhesElo` faltar — repita o padrão para campos futuros.
- Não alterar `jogadores` para array de subdocumentos sem migração: o schema usa `Mixed` para ler registros antigos sem quebrar.
- `MONGODB_URI` fica em `.env.local` e nas variáveis da Vercel; não commitar.
- Chat do YouTube exige partida ao vivo; Twitch usa chat de canal. Embeds dependem do domínio/`parent` correto.
- `HeroVideo` sempre inicia mudo; não há desmute por clique global. Somente o botão de som ativa/desativa o áudio e define volume inicial de 30%.
- `AtualizacaoAutomatica` (landing e `/assistir/[partidaId]`) faz polling a cada 10 s com `router.refresh()` apenas em aba visível. Atualiza o SSR sem recarregar a página nem perder scroll/estado client-side.
