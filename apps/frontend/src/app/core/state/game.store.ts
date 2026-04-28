import { Injectable, signal, computed } from '@angular/core';
import { GameState, Player } from '@kozel/shared';

@Injectable({ providedIn: 'root' })
export class GameStore {
  private readonly _state = signal<GameState | null>(null);
  private readonly _error = signal<string | null>(null);

  readonly state = this._state.asReadonly();
  readonly error = this._error.asReadonly();

  readonly humanPlayer = computed<Player | null>(() =>
    this._state()?.players.find((p) => p.isHuman) ?? null
  );

  readonly currentPlayer = computed<Player | null>(() => {
    const state = this._state();
    if (!state) return null;
    return state.players.find((p) => p.id === state.currentPlayerId) ?? null;
  });

  readonly isHumanTurn = computed(() => {
    const state = this._state();
    if (!state) return false;
    const current = state.players.find((p) => p.id === state.currentPlayerId);
    return current?.isHuman ?? false;
  });

  readonly phase = computed(() => this._state()?.phase ?? null);

  readonly currentTrick = computed(() => this._state()?.currentTrick ?? null);

  readonly isFirstTrick = computed(() => (this._state()?.completedTricks.length ?? 1) === 0);

  setState(state: GameState): void {
    this._state.set(state);
    this._error.set(null);
  }

  setError(message: string): void {
    this._error.set(message);
  }
}
