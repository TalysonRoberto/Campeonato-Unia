import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import PartidaModel from '@/models/Partida';
import { normalizarRounds, validarResultadoGrupos } from '@/lib/classificacao';
import { carregarDados, atualizarEstatisticasTimes, gerarPlayoffsSeNecessario, gerarFinalEDisputaTerceiro } from '@/lib/data';

function docToPartida(doc: any) {
  return {
    id: doc._id.toString(),
    timeA: doc.timeA,
    timeB: doc.timeB,
    data: doc.data || null,
    horario: doc.horario || null,
    transmissao: doc.transmissao || '',
    fase: doc.fase || 'grupos',
    status: doc.status || 'agendada',
    placarA: doc.placarA || 0,
    placarB: doc.placarB || 0,
    roundsA: doc.roundsA ?? null,
    roundsB: doc.roundsB ?? null,
    mapasEmpatados: doc.mapasEmpatados || 0,
    woA: doc.woA || 0,
    woB: doc.woB || 0,
    mapas: doc.mapas || [],
    estatisticas: doc.estatisticas || null,
    vencedor: doc.vencedor || null
  };
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();

    const partida = await PartidaModel.findById(id);
    if (!partida) {
      return NextResponse.json({ erro: 'Partida não encontrada' }, { status: 404 });
    }

    const camposPermitidos = ['data', 'horario', 'transmissao', 'fase', 'status', 'placarA', 'placarB', 'mapas', 'estatisticas', 'vencedor', 'timeA', 'timeB'];
    camposPermitidos.forEach(campo => {
      if (body[campo] !== undefined) {
        (partida as any)[campo] = body[campo];
      }
    });

    if (body.roundsA !== undefined) partida.roundsA = normalizarRounds(body.roundsA);
    if (body.roundsB !== undefined) partida.roundsB = normalizarRounds(body.roundsB);
    if (body.mapasEmpatados !== undefined) partida.mapasEmpatados = normalizarRounds(body.mapasEmpatados) ?? 0;
    if (body.woA !== undefined) partida.woA = normalizarRounds(body.woA) ?? 0;
    if (body.woB !== undefined) partida.woB = normalizarRounds(body.woB) ?? 0;

    // Só valida ao registrar resultado; editar data/transmissão de um jogo antigo não é bloqueado.
    if (body.placarA !== undefined && partida.fase === 'grupos' && partida.status === 'finalizada') {
      const erroResultado = validarResultadoGrupos({
        placarA: Number(partida.placarA) || 0,
        placarB: Number(partida.placarB) || 0,
        mapasEmpatados: partida.mapasEmpatados || 0,
        woA: partida.woA || 0,
        woB: partida.woB || 0
      });
      if (erroResultado) return NextResponse.json({ erro: erroResultado }, { status: 400 });
    }

    // Calcula vencedor automaticamente
    if (partida.status === 'finalizada') {
      const placarA = Number(partida.placarA) || 0;
      const placarB = Number(partida.placarB) || 0;

      if (partida.fase === 'grupos') {
        // Fase de grupos: 2 mapas; vence quem ganhou mais (2x0, ou 1x0 com um mapa empatado)
        if (placarA > placarB) {
          partida.vencedor = partida.timeA;
        } else if (placarB > placarA) {
          partida.vencedor = partida.timeB;
        } else {
          partida.vencedor = null; // empate
        }
      } else {
        // Playoffs: melhor de 3 (primeiro a 2 mapas)
        if (placarA >= 2 && placarA > placarB) {
          partida.vencedor = partida.timeA;
        } else if (placarB >= 2 && placarB > placarA) {
          partida.vencedor = partida.timeB;
        } else {
          partida.vencedor = null;
        }
      }
    }

    await partida.save();

    if (partida.status === 'finalizada') {
      await atualizarEstatisticasTimes();

      const dados = await carregarDados();

      if (partida.fase === 'grupos') {
        await gerarPlayoffsSeNecessario(dados);
      }

      if (['semifinal', 'semifinal1', 'semifinal2'].includes(partida.fase)) {
        await gerarFinalEDisputaTerceiro(dados);
      }
    }

    return NextResponse.json(docToPartida(partida));
  } catch (erro) {
    console.error(erro);
    return NextResponse.json({ erro: 'Erro ao atualizar partida' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    await PartidaModel.findByIdAndDelete(id);
    await atualizarEstatisticasTimes();

    return NextResponse.json({ sucesso: true });
  } catch (erro) {
    console.error(erro);
    return NextResponse.json({ erro: 'Erro ao excluir partida' }, { status: 500 });
  }
}
