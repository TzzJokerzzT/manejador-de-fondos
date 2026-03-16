import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FundCardComponent } from '../fund-card/fund-card.component';
import { SubscriptionModalComponent } from '../../../subscriptions/components/subscription-modal/subscription-modal.component';
import { FundService, UserService } from '../../../../core/services';
import { Fund } from '../../../../core/models';

@Component({
  selector: 'app-fund-list',
  standalone: true,
  imports: [CommonModule, FundCardComponent, SubscriptionModalComponent],
  templateUrl: './fund-list.component.html',
  styleUrl: './fund-list.component.css'
})
export class FundListComponent implements OnInit {
  private fundService = inject(FundService);
  private userService = inject(UserService);

  funds: Fund[] = [];
  loading = true;
  selectedFund: Fund | null = null;
  showSubscriptionModal = false;

  ngOnInit(): void {
    this.loadFunds();
  }

  loadFunds(): void {
    this.loading = true;
    this.fundService.getFunds().subscribe({
      next: (funds) => {
        this.funds = funds;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  isSubscribed(fundId: number): boolean {
    return this.userService.isSubscribedToFund(fundId);
  }

  onSubscribe(fund: Fund): void {
    this.selectedFund = fund;
    this.showSubscriptionModal = true;
  }

  closeModal(): void {
    this.showSubscriptionModal = false;
    this.selectedFund = null;
  }

  onSubscribed(): void {
    // El estado se actualiza automáticamente via BehaviorSubject
  }
}
