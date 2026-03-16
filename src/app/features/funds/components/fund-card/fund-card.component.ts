import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Fund } from '../../../../core/models';

@Component({
  selector: 'app-fund-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './fund-card.component.html',
  styleUrl: './fund-card.component.css'
})
export class FundCardComponent {
  @Input({ required: true }) fund!: Fund;
  @Input() isSubscribed = false;
  @Output() subscribe = new EventEmitter<Fund>();

  onSubscribe(): void {
    this.subscribe.emit(this.fund);
  }

  getCategoryClass(): string {
    return this.fund.categoria === 'FPV' ? 'category-fpv' : 'category-fic';
  }
}
