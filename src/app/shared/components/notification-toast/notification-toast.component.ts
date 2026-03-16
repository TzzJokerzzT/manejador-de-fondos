import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, NotificationMessage } from '../../../core/services';

@Component({
  selector: 'app-notification-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification-toast.component.html',
  styleUrl: './notification-toast.component.css'
})
export class NotificationToastComponent {
  private notificationService = inject(NotificationService);

  notifications$ = this.notificationService.notifications$;

  getIconClass(tipo: string): string {
    switch (tipo) {
      case 'success': return 'icon-success';
      case 'error': return 'icon-error';
      default: return 'icon-info';
    }
  }

  getIcon(tipo: string): string {
    switch (tipo) {
      case 'success': return '✓';
      case 'error': return '✕';
      default: return 'i';
    }
  }

  dismiss(id: string): void {
    this.notificationService.removeNotification(id);
  }
}
