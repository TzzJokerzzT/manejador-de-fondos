import { NotificationMethod } from './transaction.model';

export interface Subscription {
  fondoId: number;
  fondoNombre: string;
  monto: number;
  fechaSuscripcion: Date;
  notificacion: NotificationMethod;
}

export interface User {
  id: string;
  nombre: string;
  saldo: number;
  suscripciones: Subscription[];
}
