import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GameState } from '@kozel/shared';

const BASE = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class GameApiService {
  constructor(private readonly http: HttpClient) {}

  createGame(playerNames: string[]): Observable<GameState> {
    return this.http.post<GameState>(`${BASE}/games`, { playerNames });
  }

  getGame(gameId: string): Observable<GameState> {
    return this.http.get<GameState>(`${BASE}/games/${gameId}`);
  }

  startRound(gameId: string): Observable<GameState> {
    return this.http.post<GameState>(`${BASE}/games/${gameId}/start`, {});
  }

  reportMisdeal(gameId: string, dealerId: string): Observable<GameState> {
    return this.http.post<GameState>(`${BASE}/games/${gameId}/misdeal`, { dealerId });
  }
}
