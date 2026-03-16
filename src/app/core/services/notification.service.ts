import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, delay, tap } from 'rxjs';
import { NotificationMethod } from '../models';

export interface NotificationMessage {
  id: string;
  tipo: 'success' | 'error' | 'info';
  mensaje: string;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<NotificationMessage[]>([]);

  notifications$ = this.notificationsSubject.asObservable();

  sendNotification(
    metodo: NotificationMethod,
    fondoNombre: string,
    accion: 'suscripcion' | 'cancelacion'
  ): Observable<boolean> {
    const mensaje = accion === 'suscripcion'
      ? `Se ha enviado una notificación por ${metodo.toUpperCase()} confirmando su suscripción al fondo ${fondoNombre}`
      : `Se ha enviado una notificación por ${metodo.toUpperCase()} confirmando la cancelación del fondo ${fondoNombre}`;

    // Simular envío de notificación
    return of(true).pipe(
      delay(300),
      tap(() => this.addNotification('success', mensaje))
    );
  }

  addNotification(tipo: 'success' | 'error' | 'info', mensaje: string): void {
    const notification: NotificationMessage = {
      id: `NOTIF-${Date.now()}`,
      tipo,
      mensaje,
      timestamp: new Date()
    };

    const current = this.notificationsSubject.getValue();
    this.notificationsSubject.next([notification, ...current]);

    // Auto-remover después de 5 segundos
    setTimeout(() => this.removeNotification(notification.id), 5000);
  }

  removeNotification(id: string): void {
    const current = this.notificationsSubject.getValue();
    this.notificationsSubject.next(current.filter(n => n.id !== id));
  }

  clearAll(): void {
    this.notificationsSubject.next([]);
  }
}
