import mongoose, { Schema, Document } from 'mongoose';
import type { Jogador } from '@/lib/elos';

export interface ITime extends Document {
  nome: string;
  jogadores: Array<string | Jogador>;
  logo: string;
  logoId?: string;
  cor: string;
  mostrarDetalhesElo: boolean;
  vitorias: number;
  empates: number;
  derrotas: number;
  pontos: number;
  mapasGanhos: number;
  mapasPerdidos: number;
}

const TimeSchema = new Schema<ITime>({
  nome: { type: String, required: true },
  // Mixed mantém compatibilidade com os nicks antigos (string) e os novos objetos { nome, elo }.
  jogadores: { type: [Schema.Types.Mixed], default: [] },
  logo: { type: String, default: '/img/logo.png' },
  logoId: { type: String, default: null },
  cor: { type: String, default: '#14b8a6' },
  mostrarDetalhesElo: { type: Boolean, default: true },
  vitorias: { type: Number, default: 0 },
  empates: { type: Number, default: 0 },
  derrotas: { type: Number, default: 0 },
  pontos: { type: Number, default: 0 },
  mapasGanhos: { type: Number, default: 0 },
  mapasPerdidos: { type: Number, default: 0 }
});

// Em dev o hot reload mantém o modelo compilado com o schema antigo, que descarta campos novos ao salvar.
if (mongoose.models.Time && !mongoose.models.Time.schema.path('mostrarDetalhesElo')) {
  mongoose.deleteModel('Time');
}

export default mongoose.models.Time || mongoose.model<ITime>('Time', TimeSchema);
