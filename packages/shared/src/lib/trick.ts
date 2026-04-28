import type { Card, Trick, TrickPlay } from './types';
import { hasCardOfSuit } from './deck';

export function isValidPlay(card: Card, hand: Card[], trick: Trick | null): boolean {
  if (trick === null) return true;

  const leadSuit = trick.leadCard.suit;
  if (card.suit === leadSuit) return true;

  return !hasCardOfSuit(hand, leadSuit);
}

export function resolveTrickWinner(trick: Trick): string {
  const leadSuit = trick.leadCard.suit;

  const validPlays = trick.plays.filter((play) => play.card.suit === leadSuit);

  const winner = validPlays.reduce((best, play) =>
    play.card.value > best.card.value ? play : best
  );

  return winner.playerId;
}

export function collectTrickCards(trick: Trick): Card[] {
  return trick.plays.map((play) => play.card);
}

export function createTrick(leadCard: Card, leadPlayerId: string): Trick {
  return {
    leadCard,
    leadPlayerId,
    plays: [{ playerId: leadPlayerId, card: leadCard }],
    winnerId: null,
  };
}

export function addPlay(trick: Trick, play: TrickPlay): Trick {
  return {
    ...trick,
    plays: [...trick.plays, play],
  };
}
