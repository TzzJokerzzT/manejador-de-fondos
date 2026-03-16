import { Routes } from '@angular/router';
import { LayoutComponent } from './shared/components/layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        redirectTo: 'fondos',
        pathMatch: 'full'
      },
      {
        path: 'fondos',
        loadChildren: () => import('./features/funds/funds.routes').then(m => m.fundsRoutes)
      },
      {
        path: 'suscripciones',
        loadChildren: () => import('./features/subscriptions/subscriptions.routes').then(m => m.subscriptionsRoutes)
      },
      {
        path: 'historial',
        loadChildren: () => import('./features/transactions/transactions.routes').then(m => m.transactionsRoutes)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'fondos'
  }
];
