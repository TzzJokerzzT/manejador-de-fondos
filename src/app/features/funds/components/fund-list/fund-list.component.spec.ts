import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FundListComponent } from './fund-list.component';
import { FundService, UserService, TransactionService } from '../../../../core/services';
import { Fund } from '../../../../core/models';
import { of, delay, throwError } from 'rxjs';
import { By } from '@angular/platform-browser';

describe('FundListComponent', () => {
  let component: FundListComponent;
  let fixture: ComponentFixture<FundListComponent>;
  let fundServiceSpy: jasmine.SpyObj<FundService>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let transactionServiceSpy: jasmine.SpyObj<TransactionService>;

  const mockFunds: Fund[] = [
    { id: 1, nombre: 'FPV_BTG_PACTUAL_RECAUDADORA', montoMinimo: 75000, categoria: 'FPV' },
    { id: 2, nombre: 'FPV_BTG_PACTUAL_ECOPETROL', montoMinimo: 125000, categoria: 'FPV' },
    { id: 3, nombre: 'DEUDAPRIVADA', montoMinimo: 50000, categoria: 'FIC' }
  ];

  beforeEach(async () => {
    fundServiceSpy = jasmine.createSpyObj('FundService', ['getFunds']);
    userServiceSpy = jasmine.createSpyObj('UserService', ['isSubscribedToFund', 'getSaldo', 'canSubscribe', 'subscribe']);
    transactionServiceSpy = jasmine.createSpyObj('TransactionService', ['addTransaction', 'getTransactions']);

    fundServiceSpy.getFunds.and.returnValue(of(mockFunds));
    userServiceSpy.isSubscribedToFund.and.returnValue(false);
    userServiceSpy.getSaldo.and.returnValue(500000);
    userServiceSpy.canSubscribe.and.returnValue({ canSubscribe: true });
    userServiceSpy.subscribe.and.stub();
    transactionServiceSpy.getTransactions.and.returnValue([]);

    await TestBed.configureTestingModule({
      imports: [FundListComponent],
      providers: [
        { provide: FundService, useValue: fundServiceSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: TransactionService, useValue: transactionServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FundListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should load funds on init', () => {
      fixture.detectChanges();
      
      expect(fundServiceSpy.getFunds).toHaveBeenCalled();
      expect(component.funds.length).toBe(3);
    });

    it('should set loading to true initially', () => {
      expect(component.loading).toBe(true);
    });

    it('should set loading to false after funds are loaded', fakeAsync(() => {
      fundServiceSpy.getFunds.and.returnValue(of(mockFunds).pipe(delay(100)));
      
      fixture.detectChanges();
      expect(component.loading).toBe(true);
      
      tick(100);
      expect(component.loading).toBe(false);
    }));

    it('should set loading to false on error', fakeAsync(() => {
      fundServiceSpy.getFunds.and.returnValue(throwError(() => new Error('Error')));
      
      fixture.detectChanges();
      expect(component.loading).toBe(false);
    }));
  });

  describe('isSubscribed()', () => {
    it('should delegate to UserService', () => {
      fixture.detectChanges();
      
      component.isSubscribed(1);
      
      expect(userServiceSpy.isSubscribedToFund).toHaveBeenCalledWith(1);
    });

    it('should return true when user is subscribed', () => {
      userServiceSpy.isSubscribedToFund.and.returnValue(true);
      fixture.detectChanges();
      
      expect(component.isSubscribed(1)).toBe(true);
    });

    it('should return false when user is not subscribed', () => {
      userServiceSpy.isSubscribedToFund.and.returnValue(false);
      fixture.detectChanges();
      
      expect(component.isSubscribed(1)).toBe(false);
    });
  });

  describe('onSubscribe()', () => {
    const fund = mockFunds[0];

    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should set selectedFund', () => {
      component.onSubscribe(fund);
      
      expect(component.selectedFund).toEqual(fund);
    });

    it('should show subscription modal', () => {
      component.onSubscribe(fund);
      
      expect(component.showSubscriptionModal).toBe(true);
    });
  });

  describe('closeModal()', () => {
    beforeEach(() => {
      fixture.detectChanges();
      component.selectedFund = mockFunds[0];
      component.showSubscriptionModal = true;
    });

    it('should hide subscription modal', () => {
      component.closeModal();
      
      expect(component.showSubscriptionModal).toBe(false);
    });

    it('should clear selectedFund', () => {
      component.closeModal();
      
      expect(component.selectedFund).toBeNull();
    });
  });

  describe('onSubscribed()', () => {
    it('should exist and be callable', () => {
      expect(component.onSubscribed).toBeDefined();
      expect(() => component.onSubscribed()).not.toThrow();
    });
  });

  describe('loadFunds()', () => {
    it('should set loading to true when called', () => {
      fundServiceSpy.getFunds.and.returnValue(of(mockFunds).pipe(delay(100)));
      
      component.loadFunds();
      
      expect(component.loading).toBe(true);
    });

    it('should update funds array', fakeAsync(() => {
      fundServiceSpy.getFunds.and.returnValue(of(mockFunds));
      
      component.loadFunds();
      tick();
      
      expect(component.funds).toEqual(mockFunds);
    }));
  });

  describe('Template rendering', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should render fund cards for each fund', () => {
      const fundCards = fixture.debugElement.queryAll(By.css('app-fund-card'));
      expect(fundCards.length).toBe(3);
    });

    it('should show loading indicator when loading', () => {
      component.loading = true;
      fixture.detectChanges();
      
      const loadingElement = fixture.debugElement.query(By.css('.loading-container'));
      expect(loadingElement).toBeTruthy();
    });

    it('should hide loading indicator when not loading', () => {
      component.loading = false;
      fixture.detectChanges();
      
      const loadingElement = fixture.debugElement.query(By.css('.loading-container'));
      expect(loadingElement).toBeFalsy();
    });

    it('should show subscription modal when showSubscriptionModal is true', () => {
      component.selectedFund = mockFunds[0];
      component.showSubscriptionModal = true;
      fixture.detectChanges();
      
      const modal = fixture.debugElement.query(By.css('app-subscription-modal'));
      expect(modal).toBeTruthy();
    });

    it('should hide subscription modal when showSubscriptionModal is false', () => {
      component.showSubscriptionModal = false;
      fixture.detectChanges();
      
      const modal = fixture.debugElement.query(By.css('app-subscription-modal'));
      expect(modal).toBeFalsy();
    });
  });
});
