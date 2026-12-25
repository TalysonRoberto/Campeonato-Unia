import type { Partida, Time } from './data';

// Pontos por MAPA da fase de grupos (cada jogo tem 2 mapas): 2x0 = 200/50, 1x1 = 125/125.
// Mapa empatado (12x12) vale 50 para cada time.
export const PONTOS_MAPA_GANHO = 100;
export const PONTOS_MAPA_EMPATADO = 50;
export const PONTOS_MAPA_PERDIDO = 25;
export const PONTOS_MAPA_PERDIDO_WO = 0;

function pontosDoJogo(ganhos: number, perdidos: number, perdidosPorWo: number, empatados: number): number {
  const wo = Math.min(perdidosPorWo, perdidos);
  return (
    ganhos * PONTOS_MAPA_GANHO +
    empatados * PONTOS_MAPA_EMPATADO +
    (perdidos - wo) * PONTOS_MAPA_PERDIDO +
    wo * PONTOS_MAPA_PERDIDO_WO
  );
}

/** Valida o resultado de um jogo de grupos. Retorna a mensagem de erro ou null se estiver correto. */
export function validarResultadoGrupos(r: { placarA: number; placarB: number; mapasEmpatados: number; woA: number; woB: number }): string | null {
  if (r.placarA + r.placarB + r.mapasEmpatados !== 2) return 'Na fase de grupos cada jogo tem 2 mapas: mapas ganhos + mapas empatados precisam somar 2.';
  if (r.woA > r.placarB || r.woB > r.placarA) return 'Um time não pode ter mais derrotas por WO do que mapas perdidos.';
  return null;
}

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
    time.roundsPerdidos = 0;
    time.mapasPerdidosWo = 0;
  }

  for (const partida of partidas) {
    if (partida.fase !== 'grupos' || partida.status !== 'finalizada') continue;

    const timeA = times.find(t => t.id === partida.timeA);
    const timeB = times.find(t => t.id === partida.timeB);
    if (!timeA || !timeB) continue;

    const { placarA, placarB } = partida;
    const empatados = partida.mapasEmpatados ?? 0;

    timeA.mapasGanhos += placarA;
    timeA.mapasPerdidos += placarB;
    timeB.mapasGanhos += placarB;
    timeB.mapasPerdidos += placarA;

    // Jogos registrados antes dos rounds existirem não têm esses campos: contam como 0.
    timeA.roundsGanhos += partida.roundsA ?? 0;
    timeA.roundsPerdidos += partida.roundsB ?? 0;
    timeB.roundsGanhos += partida.roundsB ?? 0;
    timeB.roundsPerdidos += partida.roundsA ?? 0;

    // woA/woB = mapas que cada time perdeu por WO (ausente em jogos antigos = 0).
    timeA.pontos += pontosDoJogo(placarA, placarB, partida.woA ?? 0, empatados);
    timeB.pontos += pontosDoJogo(placarB, placarA, partida.woB ?? 0, empatados);

    timeA.mapasPerdidosWo += partida.woA ?? 0;
    timeB.mapasPerdidosWo += partida.woB ?? 0;

    // Empate é por MAPA (12x12). Vitória e derrota são por JOGO: quem ganhou mais mapas.
    timeA.empates += empatados;
    timeB.empates += empatados;
    if (placarA !== placarB) {
      const [vencedor, perdedor] = placarA > placarB ? [timeA, timeB] : [timeB, timeA];
      vencedor.vitorias += 1;
      perdedor.derrotas += 1;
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

/** Saldo com sinal: 8 -> "+8", -3 -> "-3", 0 -> "0". */
export function formatarSaldo(saldo: number): string {
  return saldo > 0 ? `+${saldo}` : String(saldo);
}
