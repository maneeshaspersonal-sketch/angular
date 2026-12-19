import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'board' },
  {
    path: 'board',
    title: 'Board | Sprintboard',
    loadComponent: () => import('./features/board/board').then((m) => m.Board),
  },
  {
    path: 'insights',
    title: 'Insights | Sprintboard',
    loadComponent: () => import('./features/insights/insights').then((m) => m.Insights),
  },
  { path: '**', redirectTo: 'board' },
];
