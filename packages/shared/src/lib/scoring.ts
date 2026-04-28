import type { Card, Player, GameResult, RoundResult } from './types';
import {
  KOZEL_PENALTY,
  KOZEL_PENALTY_DOUBLE,
  RED_CARD_PENALTY,
  RED_CARD_PENALTY_DOUBLE,
  PENALTY_SUIT,
  ELIMINATION_THRESHOLD,
  WINNER_SCORE,
  PARTICIPANT_SCORE,
  LOSER_SCORE,
  ZERO_PENALTY_BONUS,
} from './constants';

export function calculateCardPenalty(card: Card, isDouble: boolean): number {
  if (card.isKozel) {
    return isDouble ? KOZEL_PENALTY_DOUBLE : KOZEL_PENALTY;
  }
  if (card.suit === PENALTY_SUIT) {
    return isDouble ? RED_CARD_PENALTY_DOUBLE : RED_CARD_PENALTY;
  }
  return 0;
}

export function calculateTrickPenalty(cards: Card[], isDouble: boolean): number {
  return cards.reduce((sum, card) => sum + calculateCardPenalty(card, isDouble), 0);
}

export function calculateRoundPenalties(player: Player, isDouble: boolean): number {
  return player.collectedTricks.reduce(
    (sum, trick) => sum + calculateTrickPenalty(trick, isDouble),
    0
  );
}

export function applyPlayForSelfResult(
  players: Player[],
  playingForSelfPlayerId: string,
  succeeded: boolean,
  isDouble: boolean
): RoundResult[] {
  if (succeeded) {
    const penalty = isDouble ? 42 : 21;
    return players.map((player) => ({
      playerId: player.id,
      penaltyPoints: player.id === playingForSelfPlayerId ? 0 : penalty,
      isEliminated: player.id !== playingForSelfPlayerId && player.penaltyPoints + penalty > ELIMINATION_THRESHOLD,
    }));
  }

  return players.map((player) => ({
    playerId: player.id,
    penaltyPoints: calculateRoundPenalties(player, isDouble),
    isEliminated: player.penaltyPoints + calculateRoundPenalties(player, isDouble) > ELIMINATION_THRESHOLD,
  }));
}

export function resolveGameResult(players: Player[]): GameResult {
  const sorted = [...players].sort((a, b) => a.penaltyPoints - b.penaltyPoints);
  const winner = sorted[0];
  const loser = sorted[sorted.length - 1];

  const roundResults: RoundResult[] = players.map((player) => ({
    playerId: player.id,
    penaltyPoints: player.penaltyPoints,
    isEliminated: player.penaltyPoints > ELIMINATION_THRESHOLD,
  }));

  return {
    winnerId: winner.id,
    loserId: loser.id,
    roundResults,
    winnerReceivedZeroPenalties: winner.penaltyPoints === 0,
  };
}

export function calculateFinalScores(
  result: GameResult,
  players: Player[]
): Record<string, number> {
  const scores: Record<string, number> = {};

  for (const player of players) {
    if (player.id === result.winnerId) {
      scores[player.id] = WINNER_SCORE + (result.winnerReceivedZeroPenalties ? ZERO_PENALTY_BONUS : 0);
    } else if (player.id === result.loserId) {
      scores[player.id] = LOSER_SCORE;
    } else {
      scores[player.id] = PARTICIPANT_SCORE;
    }
  }

  return scores;
}
