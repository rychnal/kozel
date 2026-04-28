import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Suit } from '@kozel/shared';

@Component({
  selector: 'app-suit-svg',
  standalone: true,
  imports: [CommonModule],
  template: `
    @switch (suit()) {
      @case ('acorns') { <ng-container *ngTemplateOutlet="acorns" /> }
      @case ('leaves') { <ng-container *ngTemplateOutlet="leaves" /> }
      @case ('hearts') { <ng-container *ngTemplateOutlet="hearts" /> }
      @case ('bells')  { <ng-container *ngTemplateOutlet="bells"  /> }
    }

    <!-- Žalud -->
    <ng-template #acorns>
      <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- čepička žaludu -->
        <ellipse cx="20" cy="15" rx="14" ry="6" fill="#6b4226" />
        <rect x="18" y="12" width="4" height="6" rx="1" fill="#5a3518" />
        <!-- tělo žaludu -->
        <ellipse cx="20" cy="27" rx="11" ry="13" fill="#8B5E3C" />
        <ellipse cx="16" cy="24" rx="3" ry="4" fill="#a0724d" opacity="0.5" />
        <!-- stopka -->
        <rect x="19" y="39" width="2" height="7" rx="1" fill="#5a3518" />
        <ellipse cx="20" cy="47" rx="4" ry="1.5" fill="#5a3518" />
      </svg>
    </ng-template>

    <!-- Zelená / list -->
    <ng-template #leaves>
      <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- hlavní list -->
        <path d="M20 4 C6 10 2 28 20 44 C38 28 34 10 20 4Z" fill="#2d7a2d" />
        <!-- světlejší střed -->
        <path d="M20 8 C10 16 8 30 20 42 C32 30 30 16 20 8Z" fill="#3a9e3a" opacity="0.5"/>
        <!-- žilka -->
        <line x1="20" y1="8" x2="20" y2="42" stroke="#1a5a1a" stroke-width="1.5" />
        <line x1="20" y1="20" x2="12" y2="30" stroke="#1a5a1a" stroke-width="1" opacity="0.6"/>
        <line x1="20" y1="20" x2="28" y2="30" stroke="#1a5a1a" stroke-width="1" opacity="0.6"/>
      </svg>
    </ng-template>

    <!-- Srdce -->
    <ng-template #hearts>
      <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 42 C20 42 4 28 4 17 C4 10 9 5 15 5 C17.5 5 20 7 20 7 C20 7 22.5 5 25 5 C31 5 36 10 36 17 C36 28 20 42 20 42Z" fill="#c0392b"/>
        <path d="M13 10 C10 12 9 16 10 19" stroke="#e74c3c" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
      </svg>
    </ng-template>

    <!-- Zvonky -->
    <ng-template #bells>
      <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- závěs -->
        <rect x="18" y="3" width="4" height="5" rx="2" fill="#8B6914"/>
        <!-- tělo zvonu -->
        <path d="M20 8 C10 10 6 20 6 30 L34 30 C34 20 30 10 20 8Z" fill="#D4A017"/>
        <!-- okraj zvonu -->
        <path d="M4 30 Q20 36 36 30" stroke="#8B6914" stroke-width="3" fill="none" stroke-linecap="round"/>
        <rect x="4" y="29" width="32" height="4" rx="2" fill="#B8860B"/>
        <!-- kulička -->
        <circle cx="20" cy="36" r="3" fill="#8B6914"/>
        <!-- lesk -->
        <ellipse cx="14" cy="17" rx="3" ry="5" fill="#F5D060" opacity="0.4"/>
      </svg>
    </ng-template>
  `,
  styles: [`
    :host { display: inline-flex; align-items: center; justify-content: center; }
    svg { display: block; }
  `]
})
export class SuitSvgComponent {
  readonly suit = input.required<Suit>();
  readonly size = input<number>(36);
}
