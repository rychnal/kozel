import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Card } from '@kozel/shared';
import { SuitSvgComponent } from './suit-svg/suit-svg.component';

const VALUE_LABELS: Record<number, string> = {
  7: '7', 8: '8', 9: '9', 10: '10',
  11: 'Sp', 12: 'Sv', 13: 'Kr', 14: 'Es',
};

const SUIT_NAMES: Record<string, string> = {
  acorns: 'Žaludy',
  leaves: 'Zelená',
  hearts: 'Srdce',
  bells:  'Zvonky',
};

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule, SuitSvgComponent],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss',
})
export class CardComponent {
  readonly card = input.required<Card>();
  readonly playable = input(false);
  readonly faceDown = input(false);

  readonly played = output<void>();

  get valueLabel(): string {
    return VALUE_LABELS[this.card().value];
  }

  get suitName(): string {
    return SUIT_NAMES[this.card().suit];
  }

  get ariaLabel(): string {
    return `${this.valueLabel} ${this.suitName}${this.card().isKozel ? ' – KOZEL' : ''}`;
  }

  onPlay(): void {
    if (this.playable()) {
      this.played.emit();
    }
  }
}
