import { Card, Player, Trick } from '@kozel/shared';
import { PENALTY_SUIT } from '@kozel/shared';

export class AiService {
  selectCardIndex(player: Player, trick: Trick | null): number {
    const hand = player.hand;

    if (trick === null) {
      return this.selectLead(hand);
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

  private selectLead(hand: Card[]): number {
    // Vynášíme nejnižší bezpečnou kartu (vyhýbáme se srdcím a Kozlovi)
    const safe = hand
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => !card.isKozel && card.suit !== PENALTY_SUIT)
      .sort((a, b) => a.card.value - b.card.value);

    if (safe.length > 0) return safe[0].index;

    // Všechny karty jsou trestné – hrajeme nejnižší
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
      // Bereme štych nejnižší vítěznou kartou
      return winners.sort((a, b) => a.card.value - b.card.value)[0].index;
    }

    // Nemůžeme vyhrát – hodíme nejnižší kartu barvy
    return suitPlays.sort((a, b) => a.card.value - b.card.value)[0].index;
  }

  private selectDiscard(hand: Card[]): number {
    // Zbavujeme se nejdřív Kozla (13 bodů), pak srdcí od nejvyšší
    const kozel = hand.findIndex((c) => c.isKozel);
    if (kozel !== -1) return kozel;

    const hearts = hand
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => card.suit === PENALTY_SUIT)
      .sort((a, b) => b.card.value - a.card.value);

    if (hearts.length > 0) return hearts[0].index;

    // Žádné trestné karty – hodíme nejvyšší zbývající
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
