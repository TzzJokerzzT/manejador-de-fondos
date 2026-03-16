import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Transaction, TransactionType, NotificationMethod } from '../models';

@Injectable()
export class TransactionService {
  private readonly STORAGE_KEY = 'mdf_transactions';

  private transactionsSubject = new BehaviorSubject<Transaction[]>(this.loadFromStorage());

  private loadFromStorage(): Transaction[] {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        const transactions = JSON.parse(stored);
        // Convert date strings back to Date objects
        return transactions.map((txn: Transaction) => ({
          ...txn,
          fecha: new Date(txn.fecha)
        }));
      } catch {
        return [];
      }
    }
    return [];
  }

  private saveToStorage(transactions: Transaction[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(transactions));
  }

  transactions$ = this.transactionsSubject.asObservable();

  getTransactions(): Transaction[] {
    return this.transactionsSubject.getValue();
  }

  addTransaction(
    tipo: TransactionType,
    fondoId: number,
    fondoNombre: string,
    monto: number,
    notificacion: NotificationMethod
  ): Transaction {
    const transaction: Transaction = {
      id: this.generateId(),
      tipo,
      fondoId,
      fondoNombre,
      fecha: new Date(),
      monto,
      notificacion
    };

    const currentTransactions = this.transactionsSubject.getValue();
    const updatedTransactions = [transaction, ...currentTransactions];
    this.transactionsSubject.next(updatedTransactions);
    this.saveToStorage(updatedTransactions);

    return transaction;
  }

  private generateId(): string {
    return `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
