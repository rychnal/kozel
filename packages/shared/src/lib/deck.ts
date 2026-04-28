import type { Card, Suit, CardValue } from './types';
import { ALL_SUITS, ALL_VALUES, KOZEL_CARD } from './constants';

export function buildDeck(): Card[] {
  return ALL_SUITS.flatMap((suit) =>
    ALL_VALUES.map((value) => ({
      suit,
      value,
      isKozel: suit === KOZEL_CARD.suit && value === KOZEL_CARD.value,
    }))
  );
}

export function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function deal(deck: Card[], playerCount: number): { hands: Card[][]; talon: Card[] } {
  const cardsPerPlayer = Math.floor(deck.length / playerCount);
  const talonSize = deck.length % playerCount;

  const hands: Card[][] = Array.from({ length: playerCount }, (_, i) =>
    deck.slice(i * cardsPerPlayer, (i + 1) * cardsPerPlayer)
  );

  const talon = deck.slice(deck.length - talonSize);

  return { hands, talon };
}

const SUIT_ORDER: Record<Suit, number> = {
  acorns: 0,
  leaves: 1,
  hearts: 2,
  bells:  3,
};

export function sortHand(hand: Card[]): Card[] {
  return [...hand].sort((a, b) => {
    const suitDiff = SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
    return suitDiff !== 0 ? suitDiff : a.value - b.value;
  });
}

export function hasCardOfSuit(hand: Card[], suit: Suit): boolean {
  return hand.some((card) => card.suit === suit);
}

export function getCardsOfSuit(hand: Card[], suit: Suit): Card[] {
  return hand.filter((card) => card.suit === suit);
}

export function highestCardOfSuit(cards: Card[], suit: Suit): Card | null {
  const matching = cards.filter((c) => c.suit === suit);
  if (matching.length === 0) return null;
  return matching.reduce((best, card) => (card.value > best.value ? card : best));
}
