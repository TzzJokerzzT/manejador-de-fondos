import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from '../../../../core/models';

@Component({
  selector: 'app-cancel-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cancel-confirm-modal.component.html',
  styleUrl: './cancel-confirm-modal.component.css'
})
export class CancelConfirmModalComponent {
  @Input({ required: true }) subscription!: Subscription;
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  isProcessing = false;

  onConfirm(): void {
    this.isProcessing = true;
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.onCancel();
    }
  }
}
