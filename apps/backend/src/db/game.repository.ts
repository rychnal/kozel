import { GameState } from '@kozel/shared';
import { supabase } from './supabase.client';

interface GameInsert {
  id: string;
  is_double: boolean;
}

interface GameUpdate {
  ended_at: string;
  is_double: boolean;
}

interface GamePlayerInsert {
  game_id: string;
  player_name: string;
  penalty_points: number;
  is_winner: boolean;
  placement: number;
}

export class GameRepository {
  async persistGameStart(gameId: string): Promise<void> {
    const row: GameInsert = { id: gameId, is_double: false };
    const { error } = await supabase.from('games').insert(row as never);
    if (error) console.error('[GameRepository] persistGameStart failed:', error.message);
  }

  async persistGameEnd(state: GameState): Promise<void> {
    const update: GameUpdate = { ended_at: new Date().toISOString(), is_double: state.isDouble };
    const { error: updateError } = await supabase
      .from('games')
      .update(update as never)
      .eq('id', state.id);

    if (updateError) {
      console.error('[GameRepository] persistGameEnd update failed:', updateError.message);
      return;
    }

    const minPenalty = Math.min(...state.players.map((p) => p.penaltyPoints));
    const rows: GamePlayerInsert[] = state.players.map((player, index) => ({
      game_id: state.id,
      player_name: player.name,
      penalty_points: player.penaltyPoints,
      is_winner: player.penaltyPoints === minPenalty,
      placement: index + 1,
    }));

    const { error: insertError } = await supabase.from('game_players').insert(rows as never);
    if (insertError) console.error('[GameRepository] persistGameEnd insert players failed:', insertError.message);
  }
}

export const gameRepository = new GameRepository();
