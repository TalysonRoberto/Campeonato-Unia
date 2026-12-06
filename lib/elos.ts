export interface Jogador {
  nome: string;
  elo: string;
}

export const ELOS = [
  { valor: 'indefinido', nome: 'Indefinido', arquivo: 'TX_CompetitiveTier_Large_0.png' },
  { valor: 'ferro', nome: 'Ferro', arquivo: 'Iron_1_Rank.png' },
  { valor: 'ferro-1', nome: 'Ferro 1', arquivo: 'Iron_1_Rank.png' },
  { valor: 'ferro-2', nome: 'Ferro 2', arquivo: 'Iron_2_Rank.png' },
  { valor: 'ferro-3', nome: 'Ferro 3', arquivo: 'Iron_3_Rank.png' },
  { valor: 'bronze', nome: 'Bronze', arquivo: 'Bronze_1_Rank.png' },
  { valor: 'bronze-1', nome: 'Bronze 1', arquivo: 'Bronze_1_Rank.png' },
  { valor: 'bronze-2', nome: 'Bronze 2', arquivo: 'Bronze_2_Rank.png' },
  { valor: 'bronze-3', nome: 'Bronze 3', arquivo: 'Bronze_3_Rank.png' },
  { valor: 'prata', nome: 'Prata', arquivo: 'Silver_1_Rank.png' },
  { valor: 'prata-1', nome: 'Prata 1', arquivo: 'Silver_1_Rank.png' },
  { valor: 'prata-2', nome: 'Prata 2', arquivo: 'Silver_2_Rank.png' },
  { valor: 'prata-3', nome: 'Prata 3', arquivo: 'Silver_3_Rank.png' },
  { valor: 'ouro', nome: 'Ouro', arquivo: 'Gold_1_Rank.png' },
  { valor: 'ouro-1', nome: 'Ouro 1', arquivo: 'Gold_1_Rank.png' },
  { valor: 'ouro-2', nome: 'Ouro 2', arquivo: 'Gold_2_Rank.png' },
  { valor: 'ouro-3', nome: 'Ouro 3', arquivo: 'Gold_3_Rank.png' },
  { valor: 'platina', nome: 'Platina', arquivo: 'Platinum_1_Rank.png' },
  { valor: 'platina-1', nome: 'Platina 1', arquivo: 'Platinum_1_Rank.png' },
  { valor: 'platina-2', nome: 'Platina 2', arquivo: 'Platinum_2_Rank.png' },
  { valor: 'platina-3', nome: 'Platina 3', arquivo: 'Platinum_3_Rank.png' },
  { valor: 'diamante', nome: 'Diamante', arquivo: 'Diamond_1_Rank.png' },
  { valor: 'diamante-1', nome: 'Diamante 1', arquivo: 'Diamond_1_Rank.png' },
  { valor: 'diamante-2', nome: 'Diamante 2', arquivo: 'Diamond_2_Rank.png' },
  { valor: 'diamante-3', nome: 'Diamante 3', arquivo: 'Diamond_3_Rank.png' },
  { valor: 'ascendente', nome: 'Ascendente', arquivo: 'Ascendant_1_Rank.png' },
  { valor: 'ascendente-1', nome: 'Ascendente 1', arquivo: 'Ascendant_1_Rank.png' },
  { valor: 'ascendente-2', nome: 'Ascendente 2', arquivo: 'Ascendant_2_Rank.png' },
  { valor: 'ascendente-3', nome: 'Ascendente 3', arquivo: 'Ascendant_3_Rank.png' },
  { valor: 'imortal', nome: 'Imortal', arquivo: 'Immortal_1_Rank.png' },
  { valor: 'imortal-1', nome: 'Imortal 1', arquivo: 'Immortal_1_Rank.png' },
  { valor: 'imortal-2', nome: 'Imortal 2', arquivo: 'Immortal_2_Rank.png' },
  { valor: 'imortal-3', nome: 'Imortal 3', arquivo: 'Immortal_3_Rank.png' },
  { valor: 'radiante', nome: 'Radiante', arquivo: 'Radiant_Rank.png' }
] as const;

export function getElo(valor?: string | null) {
  return ELOS.find(elo => elo.valor === valor) || ELOS[0];
}

export function nomeEloSemNivel(valor?: string | null) {
  return getElo(valor).nome.replace(/s+d+$/, '');
}

export function normalizarJogadores(jogadores: unknown): Jogador[] {
  if (!Array.isArray(jogadores)) return [];

  return jogadores
    .map(jogador => {
      if (typeof jogador === 'string') {
        return { nome: jogador.trim(), elo: 'indefinido' };
      }

      if (jogador && typeof jogador === 'object' && 'nome' in jogador) {
        const nome = String((jogador as { nome: unknown }).nome || '').trim();
        const elo = 'elo' in jogador ? String((jogador as { elo: unknown }).elo || '') : '';
        return { nome, elo: getElo(elo).valor };
      }

      return { nome: '', elo: 'indefinido' };
    })
    .filter(jogador => jogador.nome.length > 0);
}

export function parseJogadores(valor: string): Jogador[] {
  const texto = valor.trim();
  if (!texto) return [];

  if (texto.startsWith('[')) {
    try {
      return normalizarJogadores(JSON.parse(texto));
    } catch {
      return [];
    }
  }

  return normalizarJogadores(texto.split(','));
}
