import { Pipe, PipeTransform } from '@angular/core';
import { Card } from '@kozel/shared';

@Pipe({ name: 'hasKozel', standalone: true })
export class HasKozelPipe implements PipeTransform {
  transform(hand: Card[] | null | undefined): boolean {
    return hand?.some((c) => c.isKozel) ?? false;
  }
}
