import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { GameApiService } from '../../core/services/game-api.service';
import { GameStore } from '../../core/state/game.store';
import { MIN_PLAYERS, MAX_PLAYERS } from '@kozel/shared';

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './lobby.component.html',
  styleUrl: './lobby.component.scss',
})
export class LobbyComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(GameApiService);
  private readonly store = inject(GameStore);
  private readonly router = inject(Router);

  readonly MIN_PLAYERS = MIN_PLAYERS;
  readonly MAX_PLAYERS = MAX_PLAYERS;

  readonly form = this.fb.group({
    players: this.fb.array(
      Array.from({ length: MIN_PLAYERS }, () => this.createPlayerControl())
    ),
  });

  get players(): FormArray {
    return this.form.get('players') as FormArray;
  }

  addPlayer(): void {
    if (this.players.length < MAX_PLAYERS) {
      this.players.push(this.createPlayerControl());
    }
  }

  removePlayer(index: number): void {
    if (this.players.length > MIN_PLAYERS) {
      this.players.removeAt(index);
    }
  }

  startGame(): void {
    if (this.form.invalid) return;

    const playerNames = (this.form.value.players as string[]).filter(Boolean);

    this.api.createGame(playerNames).subscribe((game) => {
      this.store.setState(game);
      this.router.navigate(['/game', game.id]);
    });
  }

  private createPlayerControl(): FormControl {
    return this.fb.control('', [Validators.required, Validators.minLength(2)]);
  }
}
