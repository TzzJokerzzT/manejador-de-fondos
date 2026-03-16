import { Routes } from '@angular/router';
import { SubscriptionListComponent } from './components/subscription-list/subscription-list.component';

export const subscriptionsRoutes: Routes = [
  {
    path: '',
    component: SubscriptionListComponent
  }
];
