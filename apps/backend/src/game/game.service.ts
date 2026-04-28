import { randomUUID } from 'crypto';
import {
  GameState,
  Player,
  GamePhase,
  buildDeck,
  shuffle,
  deal,
  sortHand,
  isValidPlay,
  resolveTrickWinner,
  createTrick,
  addPlay,
  collectTrickCards,
  calculateRoundPenalties,
  resolveGameResult,
  calculateFinalScores,
  ELIMINATION_THRESHOLD,
  WRONG_DEAL_PENALTY,
  WRONG_DEAL_PENALTY_DOUBLE,
  WRONG_PLAY_PENALTY,
  WRONG_PLAY_PENALTY_DOUBLE,
} from '@kozel/shared';
import { aiService } from './ai.service';
import { GameRepository, gameRepository } from '../db/game.repository';

export class GameService {
  private games = new Map<string, GameState>();

  constructor(private readonly repository: GameRepository = gameRepository) {}

  createGame(playerNames: string[]): GameState {
    const players: Player[] = playerNames.map((name, index) => ({
      id: randomUUID(),
      name,
      hand: [],
      collectedTricks: [],
      penaltyPoints: 0,
      totalScore: 0,
      isDealer: index === 0,
      isHuman: index === 0, // první hráč = člověk, ostatní = AI
    }));

    const state: GameState = {
      id: randomUUID(),
      phase: 'dealing',
      players,
      talon: [],
      currentTrick: null,
      completedTricks: [],
      currentPlayerId: players[0].id,
      dealerId: players[0].id,
      isDouble: false,
      isPlayingForSelf: false,
      playingForSelfPlayerId: null,
      roundNumber: 1,
    };

    this.dealCards(state);
    this.games.set(state.id, state);
    this.repository.persistGameStart(state.id);
    return state;
  }

  getGame(gameId: string): GameState | undefined {
    return this.games.get(gameId);
  }

  declareDouble(gameId: string, playerId: string): GameState {
    const state = this.requireGame(gameId);
    this.requirePhase(state, 'declaring');

    const player = this.requirePlayer(state, playerId);
    if (!player.hand.some((c) => c.isKozel)) {
      throw new Error('Player does not hold the Kozel card');
    }

    state.isDouble = true;
    return state;
  }

  declarePlayForSelf(gameId: string, playerId: string): GameState {
    const state = this.requireGame(gameId);
    this.requirePhase(state, 'declaring');
    this.requirePlayer(state, playerId);

    state.isPlayingForSelf = true;
    state.playingForSelfPlayerId = playerId;
    return state;
  }

  startRound(gameId: string): GameState {
    const state = this.requireGame(gameId);
    this.requirePhase(state, 'declaring');
    state.phase = 'playing';
    return state;
  }

  playCard(gameId: string, playerId: string, cardIndex: number): GameState {
    const state = this.requireGame(gameId);
    this.requirePhase(state, 'playing');

    if (state.currentPlayerId !== playerId) {
      throw new Error("Not this player's turn");
    }

    const player = this.requirePlayer(state, playerId);
    const card = player.hand[cardIndex];

    if (!card) throw new Error('Invalid card index');

    if (!isValidPlay(card, player.hand, { trick: state.currentTrick, isFirstTrick: state.completedTricks.length === 0 })) {
      this.applyWrongPlayPenalty(state, player);
      return state;
    }

    this.executePlay(state, player, cardIndex);
    return state;
  }

  // Zahraje jednu kartu za AI – voláno z gateway ve smyčce s prodlevou
  aiPlay(gameId: string): GameState {
    const state = this.requireGame(gameId);
    const player = state.players.find((p) => p.id === state.currentPlayerId)!;

    if (player.isHuman) throw new Error('Current player is human');

    const cardIndex = aiService.selectCardIndex(player, { trick: state.currentTrick, isFirstTrick: state.completedTricks.length === 0 });
    this.executePlay(state, player, cardIndex);
    return state;
  }

  isNextPlayerAi(gameId: string): boolean {
    const state = this.games.get(gameId);
    if (!state || state.phase !== 'playing') return false;
    const current = state.players.find((p) => p.id === state.currentPlayerId);
    return !!current && !current.isHuman;
  }

  penalizeMisdeal(gameId: string, dealerId: string): GameState {
    const state = this.requireGame(gameId);
    const dealer = this.requirePlayer(state, dealerId);
    dealer.penaltyPoints += state.isDouble ? WRONG_DEAL_PENALTY_DOUBLE : WRONG_DEAL_PENALTY;
    this.redeal(state);
    return state;
  }

  // Vrátí true pokud všichni hráli a štych čeká na finalizaci (3s prodleva)
  isTrickPendingFinalization(gameId: string): boolean {
    const state = this.games.get(gameId);
    if (!state?.currentTrick) return false;
    return (
      state.currentTrick.winnerId !== null &&
      state.currentTrick.plays.length === state.players.length
    );
  }

  // Volá gateway po 3s prodlevě – vyčistí stůl a přesune na dalšího hráče
  finalizeTrick(gameId: string): GameState {
    const state = this.requireGame(gameId);
    const trick = state.currentTrick!;

    state.completedTricks.push(trick);
    const winner = state.players.find((p) => p.id === trick.winnerId)!;
    winner.collectedTricks.push(collectTrickCards(trick));

    state.currentTrick = null;
    state.currentPlayerId = trick.winnerId!;

    if (state.players.every((p) => p.hand.length === 0)) {
      this.scoreRound(state);
    }

    return state;
  }

  private executePlay(state: GameState, player: Player, cardIndex: number): void {
    const card = player.hand.splice(cardIndex, 1)[0];

    if (state.currentTrick === null) {
      state.currentTrick = createTrick(card, player.id);
    } else {
      state.currentTrick = addPlay(state.currentTrick, { playerId: player.id, card });
    }

    const allPlayed = state.currentTrick.plays.length === state.players.length;

    if (allPlayed) {
      // Jen určíme vítěze – stůl zůstane viditelný, gateway počká 3s a zavolá finalizeTrick()
      state.currentTrick.winnerId = resolveTrickWinner(state.currentTrick);
    } else {
      state.currentPlayerId = this.nextPlayerId(state, player.id);
    }
  }

  private scoreRound(state: GameState): void {
    state.phase = 'scoring';

    for (const player of state.players) {
      player.penaltyPoints += calculateRoundPenalties(player, state.isDouble);
    }

    if (state.players.some((p) => p.penaltyPoints > ELIMINATION_THRESHOLD)) {
      state.phase = 'finished';
      const result = resolveGameResult(state.players);
      const scores = calculateFinalScores(result, state.players);
      for (const player of state.players) {
        player.totalScore += scores[player.id];
      }
      this.repository.persistGameEnd(state);
    } else {
      this.prepareNextRound(state);
    }
  }

  private prepareNextRound(state: GameState): void {
    const currentDealerIndex = state.players.findIndex((p) => p.id === state.dealerId);
    const nextDealerIndex = (currentDealerIndex + 1) % state.players.length;
    const nextDealer = state.players[nextDealerIndex];

    state.players.forEach((p) => {
      p.isDealer = p.id === nextDealer.id;
      p.collectedTricks = [];
    });

    state.dealerId = nextDealer.id;
    state.currentPlayerId = nextDealer.id;
    state.isDouble = false;
    state.isPlayingForSelf = false;
    state.playingForSelfPlayerId = null;
    state.completedTricks = [];
    state.currentTrick = null;
    state.roundNumber += 1;

    this.dealCards(state);
  }

  private dealCards(state: GameState): void {
    const deck = shuffle(buildDeck());
    const { hands, talon } = deal(deck, state.players.length);
    state.players.forEach((player, i) => { player.hand = sortHand(hands[i]); });
    state.talon = talon;
    state.phase = 'declaring';
  }

  private redeal(state: GameState): void {
    state.players.forEach((p) => { p.hand = []; p.collectedTricks = []; });
    this.dealCards(state);
  }

  private applyWrongPlayPenalty(state: GameState, player: Player): void {
    player.penaltyPoints += state.isDouble ? WRONG_PLAY_PENALTY_DOUBLE : WRONG_PLAY_PENALTY;
  }

  private nextPlayerId(state: GameState, currentId: string): string {
    const index = state.players.findIndex((p) => p.id === currentId);
    return state.players[(index + 1) % state.players.length].id;
  }

  private requireGame(gameId: string): GameState {
    const state = this.games.get(gameId);
    if (!state) throw new Error(`Game ${gameId} not found`);
    return state;
  }

  private requirePlayer(state: GameState, playerId: string): Player {
    const player = state.players.find((p) => p.id === playerId);
    if (!player) throw new Error(`Player ${playerId} not in game`);
    return player;
  }

  private requirePhase(state: GameState, phase: GamePhase): void {
    if (state.phase !== phase) {
      throw new Error(`Expected phase ${phase}, got ${state.phase}`);
    }
  }
}

export const gameService = new GameService();
