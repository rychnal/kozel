export type Suit = 'acorns' | 'leaves' | 'hearts' | 'bells';

export type CardValue = 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

export interface Card {
  suit: Suit;
  value: CardValue;
  isKozel: boolean;
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  collectedTricks: Card[][];
  penaltyPoints: number;
  totalScore: number;
  isDealer: boolean;
  isHuman: boolean;
}

export interface Trick {
  leadCard: Card;
  leadPlayerId: string;
  plays: TrickPlay[];
  winnerId: string | null;
}

export interface TrickPlay {
  playerId: string;
  card: Card;
}

export type GamePhase =
  | 'waiting'
  | 'dealing'
  | 'declaring'
  | 'playing'
  | 'scoring'
  | 'finished';

export interface GameState {
  id: string;
  phase: GamePhase;
  players: Player[];
  talon: Card[];
  currentTrick: Trick | null;
  completedTricks: Trick[];
  currentPlayerId: string;
  dealerId: string;
  isDouble: boolean;
  isPlayingForSelf: boolean;
  playingForSelfPlayerId: string | null;
  roundNumber: number;
}

export interface PlayContext {
  trick: Trick | null;
  isFirstTrick: boolean;
}

export interface RoundResult {
  playerId: string;
  penaltyPoints: number;
  isEliminated: boolean;
}

export interface GameResult {
  winnerId: string;
  loserId: string;
  roundResults: RoundResult[];
  winnerReceivedZeroPenalties: boolean;
}
