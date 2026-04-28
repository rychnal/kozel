import type { Card, PlayContext, Trick, TrickPlay } from './types';
import { PENALTY_SUIT, ALL_VALUES } from './constants';
import { hasCardOfSuit } from './deck';

const CARDS_PER_SUIT = ALL_VALUES.length;

export function isValidPlay(card: Card, hand: Card[], context: PlayContext): boolean {
  const { trick, isFirstTrick } = context;

  if (trick === null) {
    // V prvním štychu nesmí vynášející hrát červenou,
    // ledaže drží všech 8 červených karet
    if (isFirstTrick && card.suit === PENALTY_SUIT) {
      return hand.filter((c) => c.suit === PENALTY_SUIT).length === CARDS_PER_SUIT;
    }
    return true;
  }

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
