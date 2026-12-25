import mongoose, { Schema, Document } from 'mongoose';

export interface IPartida extends Document {
  timeA: string;
  timeB: string;
  data: string | null;
  horario: string | null;
  transmissao: string;
  fase: string;
  status: 'agendada' | 'ao_vivo' | 'finalizada';
  placarA: number;
  placarB: number;
  roundsA: number | null;
  roundsB: number | null;
  mapasEmpatados: number;
  woA: number;
  woB: number;
  mapas: string[];
  estatisticas: any;
  vencedor: string | null;
}

const PartidaSchema = new Schema<IPartida>({
  timeA: { type: String, required: true },
  timeB: { type: String, required: true },
  data: { type: String, default: null },
  horario: { type: String, default: null },
  transmissao: { type: String, default: '' },
  fase: { type: String, default: 'grupos' },
  status: { type: String, enum: ['agendada', 'ao_vivo', 'finalizada'], default: 'agendada' },
  placarA: { type: Number, default: 0 },
  placarB: { type: Number, default: 0 },
  // Total de rounds ganhos no jogo (soma dos mapas). null = ainda não informado.
  roundsA: { type: Number, default: null },
  roundsB: { type: Number, default: null },
  // Mapas que terminaram empatados (12x12), iguais para os dois times.
  mapasEmpatados: { type: Number, default: 0 },
  // Quantos mapas cada time PERDEU por WO (esses mapas não dão ponto ao perdedor).
  woA: { type: Number, default: 0 },
  woB: { type: Number, default: 0 },
  mapas: { type: [String], default: [] },
  estatisticas: { type: Schema.Types.Mixed, default: null },
  vencedor: { type: String, default: null }
});

// Em dev o hot reload mantém o modelo compilado com o schema antigo, que descarta campos novos ao salvar.
if (mongoose.models.Partida && !mongoose.models.Partida.schema.path('mapasEmpatados')) {
  mongoose.deleteModel('Partida');
}

export default mongoose.models.Partida || mongoose.model<IPartida>('Partida', PartidaSchema);
