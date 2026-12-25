import type { Partida, Time } from './data';

// Pontos por jogo da fase de grupos (cada jogo tem 2 mapas).
export const PONTOS_VITORIA = 100; // 2x0
export const PONTOS_EMPATE = 50; // 1x1
export const PONTOS_DERROTA = 25; // 0x2

/** Total de rounds informado no admin, ou null quando ainda não foi preenchido. */
export function normalizarRounds(valor: unknown): number | null {
  if (valor === null || valor === undefined || valor === '') return null;
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= 0 ? numero : null;
}

/** Recalcula (in-place) as estatísticas dos times a partir dos jogos finalizados da fase de grupos. */
export function calcularEstatisticas(times: Time[], partidas: Partida[]): void {
  for (const time of times) {
    time.vitorias = 0;
    time.empates = 0;
    time.derrotas = 0;
    time.pontos = 0;
    time.mapasGanhos = 0;
    time.mapasPerdidos = 0;
    time.roundsGanhos = 0;
  }

  for (const partida of partidas) {
    if (partida.fase !== 'grupos' || partida.status !== 'finalizada') continue;

    const timeA = times.find(t => t.id === partida.timeA);
    const timeB = times.find(t => t.id === partida.timeB);
    if (!timeA || !timeB) continue;

    const { placarA, placarB } = partida;

    timeA.mapasGanhos += placarA;
    timeA.mapasPerdidos += placarB;
    timeB.mapasGanhos += placarB;
    timeB.mapasPerdidos += placarA;

    // Jogos registrados antes dos rounds existirem não têm esses campos: contam como 0.
    timeA.roundsGanhos += partida.roundsA ?? 0;
    timeB.roundsGanhos += partida.roundsB ?? 0;

    if (placarA === 1 && placarB === 1) {
      for (const time of [timeA, timeB]) {
        time.empates += 1;
        time.pontos += PONTOS_EMPATE;
      }
    } else if ((placarA === 2 && placarB === 0) || (placarB === 2 && placarA === 0)) {
      const [vencedor, perdedor] = placarA > placarB ? [timeA, timeB] : [timeB, timeA];
      vencedor.vitorias += 1;
      vencedor.pontos += PONTOS_VITORIA;
      perdedor.derrotas += 1;
      perdedor.pontos += PONTOS_DERROTA;
    }
  }
}

/** Ordem da tabela: pontos > mapas ganhos > rounds ganhos > vitórias > menos derrotas. */
export function compararClassificacao(a: Time, b: Time): number {
  return (
    b.pontos - a.pontos ||
    b.mapasGanhos - a.mapasGanhos ||
    b.roundsGanhos - a.roundsGanhos ||
    b.vitorias - a.vitorias ||
    a.derrotas - b.derrotas
  );
}
