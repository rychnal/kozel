import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./features/lobby/lobby.component').then((m) => m.LobbyComponent),
  },
  {
    path: 'game/:id',
    loadComponent: () =>
      import('./features/game/game-board.component').then((m) => m.GameBoardComponent),
  },
  { path: '**', redirectTo: '' },
];
