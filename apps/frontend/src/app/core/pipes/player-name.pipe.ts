import { Pipe, PipeTransform } from '@angular/core';
import { Player } from '@kozel/shared';

@Pipe({ name: 'playerName', standalone: true })
export class PlayerNamePipe implements PipeTransform {
  transform(players: Player[], playerId: string): string {
    return players.find((p) => p.id === playerId)?.name ?? playerId;
  }
}
