import { Injectable, OnDestroy } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Subject } from 'rxjs';
import { GameState } from '@kozel/shared';

const API_URL = 'http://localhost:3000';

@Injectable({ providedIn: 'root' })
export class GameSocketService implements OnDestroy {
  private socket: Socket = io(API_URL, { autoConnect: false });

  readonly gameState$ = new Subject<GameState>();
  readonly error$ = new Subject<string>();

  connect(): void {
    this.socket.connect();
    this.socket.on('game:state', (state: GameState) => this.gameState$.next(state));
    this.socket.on('game:error', (message: string) => this.error$.next(message));
  }

  joinGame(gameId: string): void {
    this.socket.emit('game:join', gameId);
  }

  playCard(gameId: string, playerId: string, cardIndex: number): void {
    this.socket.emit('game:play', { gameId, playerId, cardIndex });
  }

  declareDouble(gameId: string, playerId: string): void {
    this.socket.emit('game:double', { gameId, playerId });
  }

  declarePlayForSelf(gameId: string, playerId: string): void {
    this.socket.emit('game:play-for-self', { gameId, playerId });
  }

  startGame(gameId: string): void {
    this.socket.emit('game:start', { gameId });
  }

  ngOnDestroy(): void {
    this.socket.disconnect();
  }
}
