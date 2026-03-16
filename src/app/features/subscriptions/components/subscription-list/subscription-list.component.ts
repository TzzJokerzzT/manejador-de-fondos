import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService, TransactionService, NotificationService } from '../../../../core/services';
import { Subscription } from '../../../../core/models';
import { CancelConfirmModalComponent } from '../cancel-confirm-modal/cancel-confirm-modal.component';

@Component({
  selector: 'app-subscription-list',
  standalone: true,
  imports: [CommonModule, CancelConfirmModalComponent],
  templateUrl: './subscription-list.component.html',
  styleUrl: './subscription-list.component.css'
})
export class SubscriptionListComponent {
  private userService = inject(UserService);
  private transactionService = inject(TransactionService);
  private notificationService = inject(NotificationService);

  user$ = this.userService.user$;
  
  showCancelModal = false;
  subscriptionToCancel: Subscription | null = null;

  onCancel(fondoId: number): void {
    const user = this.userService.getUser();
    this.subscriptionToCancel = user.suscripciones.find(sub => sub.fondoId === fondoId) || null;
    if (this.subscriptionToCancel) {
      this.showCancelModal = true;
    }
  }

  confirmCancel(): void {
    if (!this.subscriptionToCancel) return;

    const subscription = this.subscriptionToCancel;
    
    // Cancelar suscripción (devuelve el dinero)
    this.userService.cancelSubscription(subscription.fondoId);

    // Registrar transacción
    this.transactionService.addTransaction(
      'cancelacion',
      subscription.fondoId,
      subscription.fondoNombre,
      subscription.monto,
      subscription.notificacion
    );

    // Enviar notificación
    this.notificationService.sendNotification(
      subscription.notificacion,
      subscription.fondoNombre,
      'cancelacion'
    ).subscribe(() => {
      this.closeCancelModal();
    });
  }

  closeCancelModal(): void {
    this.showCancelModal = false;
    this.subscriptionToCancel = null;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}
