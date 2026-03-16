import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Fund, NotificationMethod } from '../../../../core/models';
import { UserService, TransactionService, NotificationService } from '../../../../core/services';

@Component({
  selector: 'app-subscription-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './subscription-modal.component.html',
  styleUrl: './subscription-modal.component.css'
})
export class SubscriptionModalComponent implements OnInit {
  @Input({ required: true }) fund!: Fund;
  @Output() close = new EventEmitter<void>();
  @Output() subscribed = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private transactionService = inject(TransactionService);
  private notificationService = inject(NotificationService);

  subscriptionForm!: FormGroup;
  userBalance = 0;
  errorMessage = '';
  isSubmitting = false;

  ngOnInit(): void {
    this.userBalance = this.userService.getSaldo();
    this.initForm();
  }

  private initForm(): void {
    this.subscriptionForm = this.fb.group({
      monto: [this.fund.montoMinimo, [
        Validators.required,
        Validators.min(this.fund.montoMinimo)
      ]],
      notificacion: ['email', Validators.required]
    });
  }

  get montoControl() {
    return this.subscriptionForm.get('monto');
  }

  get notificacionControl() {
    return this.subscriptionForm.get('notificacion');
  }

  onSubmit(): void {
    if (this.subscriptionForm.invalid) {
      this.subscriptionForm.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.isSubmitting = true;

    const monto = this.subscriptionForm.value.monto;
    const notificacion: NotificationMethod = this.subscriptionForm.value.notificacion;

    // Validar si puede suscribirse
    const validation = this.userService.canSubscribe(this.fund, monto);
    
    if (!validation.canSubscribe) {
      this.errorMessage = validation.error || 'No se puede completar la suscripción';
      this.isSubmitting = false;
      return;
    }

    // Realizar suscripción
    this.userService.subscribe(this.fund, monto, notificacion);
    
    // Registrar transacción
    this.transactionService.addTransaction(
      'apertura',
      this.fund.id,
      this.fund.nombre,
      monto,
      notificacion
    );

    // Enviar notificación
    this.notificationService.sendNotification(notificacion, this.fund.nombre, 'suscripcion')
      .subscribe(() => {
        this.isSubmitting = false;
        this.subscribed.emit();
        this.close.emit();
      });
  }

  onClose(): void {
    this.close.emit();
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.onClose();
    }
  }
}
