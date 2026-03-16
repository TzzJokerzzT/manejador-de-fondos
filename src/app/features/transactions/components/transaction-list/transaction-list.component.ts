import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionService } from '../../../../core/services';
import { Transaction } from '../../../../core/models';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './transaction-list.component.html',
  styleUrl: './transaction-list.component.css'
})
export class TransactionListComponent {
  private transactionService = inject(TransactionService);

  transactions$ = this.transactionService.transactions$;

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getTypeLabel(tipo: string): string {
    return tipo === 'apertura' ? 'Apertura' : 'Cancelación';
  }

  getTypeClass(tipo: string): string {
    return tipo === 'apertura' ? 'type-apertura' : 'type-cancelacion';
  }
}
