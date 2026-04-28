import type { Suit, CardValue } from './types';

export const DECK_SIZE = 32;
export const ELIMINATION_THRESHOLD = 100;
export const MAX_PENALTY_PER_ROUND = 21;
export const MAX_PENALTY_PER_ROUND_DOUBLE = 42;

export const KOZEL_PENALTY = 13;
export const KOZEL_PENALTY_DOUBLE = 26;
export const RED_CARD_PENALTY = 1;
export const RED_CARD_PENALTY_DOUBLE = 2;

export const WRONG_DEAL_PENALTY = 5;
export const WRONG_DEAL_PENALTY_DOUBLE = 10;
export const WRONG_PLAY_PENALTY = 21;
export const WRONG_PLAY_PENALTY_DOUBLE = 42;

export const WINNER_SCORE = 3;
export const PARTICIPANT_SCORE = 1;
export const LOSER_SCORE = 0;
export const ZERO_PENALTY_BONUS = 3;

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 6;
export const RECOMMENDED_PLAYERS = 4;

// Zelený svršek = Svršek (12) barvy zelená (listy)
export const KOZEL_CARD: { suit: Suit; value: CardValue } = {
  suit: 'leaves',
  value: 12,
};

// Červená barva = srdce (hearts) → trestné body
export const PENALTY_SUIT: Suit = 'hearts';

export const ALL_SUITS: Suit[] = ['acorns', 'leaves', 'hearts', 'bells'];

export const VALUE_LABELS: Record<number, string> = {
  7: '7', 8: '8', 9: '9', 10: '10',
  11: 'Sp', 12: 'Sv', 13: 'Kr', 14: 'Es',
};

export const ALL_VALUES: CardValue[] = [7, 8, 9, 10, 11, 12, 13, 14];
