import { Component, computed, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { GameStore } from '../../core/state/game.store';
import { GameSocketService } from '../../core/services/game-socket.service';
import { GameApiService } from '../../core/services/game-api.service';
import { CardComponent } from './components/card/card.component';
import { PlayerNamePipe } from '../../core/pipes/player-name.pipe';
import { HasKozelPipe } from '../../core/pipes/has-kozel.pipe';
import { isValidPlay } from '@kozel/shared';
import type { Card } from '@kozel/shared';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [CommonModule, CardComponent, PlayerNamePipe, HasKozelPipe],
  templateUrl: './game-board.component.html',
  styleUrl: './game-board.component.scss',
})
export class GameBoardComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly socket = inject(GameSocketService);
  private readonly api = inject(GameApiService);
  readonly store = inject(GameStore);
  readonly opponents = computed(() => this.store.state()?.players.filter(p => !p.isHuman) ?? []);

  private subscriptions = new Subscription();

  ngOnInit(): void {
    const gameId = this.route.snapshot.paramMap.get('id')!;

    this.socket.connect();
    this.socket.joinGame(gameId);

    this.subscriptions.add(
      this.socket.gameState$.subscribe((state) => this.store.setState(state))
    );
    this.subscriptions.add(
      this.socket.error$.subscribe((msg) => this.store.setError(msg))
    );

    if (!this.store.state()) {
      this.api.getGame(gameId).subscribe((state) => this.store.setState(state));
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  canPlay(card: Card): boolean {
    if (!this.store.isHumanTurn()) return false;
    if (this.store.phase() !== 'playing') return false;
    const hand = this.store.humanPlayer()?.hand ?? [];
    return isValidPlay(card, hand, { trick: this.store.currentTrick(), isFirstTrick: this.store.isFirstTrick() });
  }

  playCard(cardIndex: number): void {
    const state = this.store.state()!;
    const human = this.store.humanPlayer()!;
    this.socket.playCard(state.id, human.id, cardIndex);
  }

  declareDouble(): void {
    const state = this.store.state()!;
    const human = this.store.humanPlayer()!;
    this.socket.declareDouble(state.id, human.id);
  }

  declarePlayForSelf(): void {
    const state = this.store.state()!;
    const human = this.store.humanPlayer()!;
    this.socket.declarePlayForSelf(state.id, human.id);
  }

  startRound(): void {
    this.socket.startGame(this.store.state()!.id);
  }
}
