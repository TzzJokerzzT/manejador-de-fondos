export type TransactionType = 'apertura' | 'cancelacion';
export type NotificationMethod = 'email' | 'sms';

export interface Transaction {
  id: string;
  tipo: TransactionType;
  fondoId: number;
  fondoNombre: string;
  fecha: Date;
  monto: number;
  notificacion: NotificationMethod;
}
