import { Card, PlayContext, Player, Trick } from '@kozel/shared';
import { ALL_VALUES, PENALTY_SUIT } from '@kozel/shared';

const CARDS_PER_SUIT = ALL_VALUES.length;

export class AiService {
  selectCardIndex(player: Player, context: PlayContext): number {
    const hand = player.hand;
    const { trick, isFirstTrick } = context;

    if (trick === null) {
      return this.selectLead(hand, isFirstTrick);
    }

    const leadSuit = trick.leadCard.suit;
    const suitPlays = hand
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => card.suit === leadSuit);

    if (suitPlays.length > 0) {
      return this.selectFollowCard(suitPlays, trick, leadSuit);
    }

    return this.selectDiscard(hand);
  }

  private selectLead(hand: Card[], isFirstTrick: boolean): number {
    const heartsCount = hand.filter((c) => c.suit === PENALTY_SUIT).length;
    const canLeadHearts = !isFirstTrick || heartsCount === CARDS_PER_SUIT;

    const safe = hand
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => !card.isKozel && (canLeadHearts || card.suit !== PENALTY_SUIT))
      .sort((a, b) => a.card.value - b.card.value);

    if (safe.length > 0) return safe[0].index;

    // Všechny karty jsou trestné nebo jen červené v prvním štychu – hrajeme nejnižší netrestnou
    const nonHearts = hand
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => card.suit !== PENALTY_SUIT)
      .sort((a, b) => a.card.value - b.card.value);

    if (nonHearts.length > 0) return nonHearts[0].index;

    return hand
      .map((card, index) => ({ card, index }))
      .sort((a, b) => a.card.value - b.card.value)[0].index;
  }

  private selectFollowCard(
    suitPlays: { card: Card; index: number }[],
    trick: Trick,
    leadSuit: string
  ): number {
    const currentBest = this.highestValueInTrick(trick, leadSuit);
    const winners = suitPlays.filter(({ card }) => card.value > currentBest);

    if (winners.length > 0) {
      return winners.sort((a, b) => a.card.value - b.card.value)[0].index;
    }

    return suitPlays.sort((a, b) => a.card.value - b.card.value)[0].index;
  }

  private selectDiscard(hand: Card[]): number {
    const kozel = hand.findIndex((c) => c.isKozel);
    if (kozel !== -1) return kozel;

    const hearts = hand
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => card.suit === PENALTY_SUIT)
      .sort((a, b) => b.card.value - a.card.value);

    if (hearts.length > 0) return hearts[0].index;

    return hand
      .map((card, index) => ({ card, index }))
      .sort((a, b) => b.card.value - a.card.value)[0].index;
  }

  private highestValueInTrick(trick: Trick, suit: string): number {
    const values = trick.plays
      .filter((p) => p.card.suit === suit)
      .map((p) => p.card.value);
    return values.length > 0 ? Math.max(...values) : 0;
  }
}

export const aiService = new AiService();
