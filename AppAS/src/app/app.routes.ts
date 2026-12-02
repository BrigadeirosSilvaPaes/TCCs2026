import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'as',
    pathMatch: 'full',
  },
  {
    path: 'as',
    loadComponent: () =>
      import('./as/as.page').then((m) => m.AsPage),
  },
];