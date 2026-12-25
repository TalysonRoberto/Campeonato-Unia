---
tipo: banco
area: campeonato
status: ativo
tokens: baixo
fonte:
  - models/Time.ts
  - models/Partida.ts
  - models/Torneio.ts
  - models/Admin.ts
  - lib/mongodb.ts
  - lib/gridfs.ts
  - lib/elos.ts
atualizado: 2026-12-25
tags: [mongodb, mongoose, gridfs, schema]
---

> [!tldr] TL;DR
> Persistência principal em MongoDB Atlas via Mongoose (`Time`, `Partida`, `Torneio`, `Admin`); logos ficam no GridFS. Jogadores aceitam formato novo `{nome, elo}` e strings antigas, normalizadas como elo `indefinido`.

# Persistência MongoDB

## Coleções
- **Time:** nome, jogadores, logo/logoId, cor e estatísticas (vitórias, empates, derrotas, pontos, mapas ganhos/perdidos).
- **Partida:** times, data/horário, transmissão, fase, status, placar (mapas ganhos), `roundsA`/`roundsB` (total de rounds no jogo; `null` = não informado, conta 0), `mapasEmpatados` (12×12, vale para os dois times, padrão 0), `woA`/`woB` (mapas que o time **perdeu** por WO, padrão 0), mapas, estatísticas e vencedor. Rounds por time são calculados, não gravados em `Time`.
- **Torneio:** nome, fase atual, status e datas.
- **Admin:** usuário e senha usados por `/api/admin/login`.

## Jogadores e elos
| Campo | Tipo | Observação |
|---|---|---|
| `jogadores[].nome` | string | Nick do jogador |
| `jogadores[].elo` | string | Valor do catálogo em `lib/elos.ts`; padrão `indefinido` |

O campo usa `Schema.Types.Mixed` para compatibilidade: documentos antigos com `jogadores: string[]` continuam legíveis. `normalizarJogadores()` sempre entrega `{nome, elo}[]` às APIs/landing. Ao salvar pelo admin, o time passa a usar o formato novo.

## Arquivos e ambiente
- `MONGODB_URI` vem de `.env.local`/Vercel e não é versionada.
- Upload de logo grava no GridFS; `logo` aponta para `/api/imagem/<logoId>`.
- Ícones de elo são assets estáticos em `public/img/elos/`, não documentos do banco.
- `data/dados.json` é apenas fallback local sem conexão configurada e está no `.gitignore`.
