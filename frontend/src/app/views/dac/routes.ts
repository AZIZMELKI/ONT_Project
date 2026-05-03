import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./dac.component').then(m => m.DacComponent),
    data: {
      title: $localize`DAC Dashboard`
    }
  }
];

