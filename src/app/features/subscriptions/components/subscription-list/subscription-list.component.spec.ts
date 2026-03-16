import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es-CO';
import { SubscriptionListComponent } from './subscription-list.component';
import { UserService, TransactionService, NotificationService } from '../../../../core/services';
import { User, Subscription } from '../../../../core/models';
import { BehaviorSubject, of } from 'rxjs';
import { By } from '@angular/platform-browser';

// Register locale for tests
registerLocaleData(localeEs, 'es-CO');

describe('SubscriptionListComponent', () => {
  let component: SubscriptionListComponent;
  let fixture: ComponentFixture<SubscriptionListComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let transactionServiceSpy: jasmine.SpyObj<TransactionService>;
  let notificationServiceSpy: jasmine.SpyObj<NotificationService>;
  let userSubject: BehaviorSubject<User>;

  const mockSubscription: Subscription = {
    fondoId: 1,
    fondoNombre: 'FPV_BTG_PACTUAL_RECAUDADORA',
    monto: 100000,
    fechaSuscripcion: new Date('2024-01-15'),
    notificacion: 'email'
  };

  const mockUser: User = {
    id: '1',
    nombre: 'Usuario Demo',
    saldo: 400000,
    suscripciones: [mockSubscription]
  };

  beforeEach(async () => {
    userSubject = new BehaviorSubject<User>(mockUser);

    userServiceSpy = jasmine.createSpyObj('UserService', ['getUser', 'cancelSubscription'], {
      user$: userSubject.asObservable()
    });
    transactionServiceSpy = jasmine.createSpyObj('TransactionService', ['addTransaction']);
    notificationServiceSpy = jasmine.createSpyObj('NotificationService', ['sendNotification']);

    userServiceSpy.getUser.and.returnValue(mockUser);
    notificationServiceSpy.sendNotification.and.returnValue(of(true));

    await TestBed.configureTestingModule({
      imports: [SubscriptionListComponent],
      providers: [
        { provide: UserService, useValue: userServiceSpy },
        { provide: TransactionService, useValue: transactionServiceSpy },
        { provide: NotificationService, useValue: notificationServiceSpy },
        { provide: LOCALE_ID, useValue: 'es-CO' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SubscriptionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initial state', () => {
    it('should have showCancelModal as false', () => {
      expect(component.showCancelModal).toBe(false);
    });

    it('should have subscriptionToCancel as null', () => {
      expect(component.subscriptionToCancel).toBeNull();
    });

    it('should expose user$ from UserService', (done) => {
      component.user$.subscribe(user => {
        expect(user).toEqual(mockUser);
        done();
      });
    });
  });

  describe('onCancel()', () => {
    it('should find subscription by fondoId', () => {
      component.onCancel(1);
      
      expect(userServiceSpy.getUser).toHaveBeenCalled();
      expect(component.subscriptionToCancel).toEqual(mockSubscription);
    });

    it('should show cancel modal when subscription found', () => {
      component.onCancel(1);
      
      expect(component.showCancelModal).toBe(true);
    });

    it('should not show modal when subscription not found', () => {
      component.onCancel(999);
      
      expect(component.showCancelModal).toBe(false);
      expect(component.subscriptionToCancel).toBeNull();
    });
  });

  describe('confirmCancel()', () => {
    beforeEach(() => {
      component.subscriptionToCancel = mockSubscription;
      component.showCancelModal = true;
    });

    it('should not proceed if subscriptionToCancel is null', () => {
      component.subscriptionToCancel = null;
      
      component.confirmCancel();
      
      expect(userServiceSpy.cancelSubscription).not.toHaveBeenCalled();
    });

    it('should call userService.cancelSubscription', fakeAsync(() => {
      component.confirmCancel();
      tick();
      
      expect(userServiceSpy.cancelSubscription).toHaveBeenCalledWith(1);
    }));

    it('should call transactionService.addTransaction', fakeAsync(() => {
      component.confirmCancel();
      tick();
      
      expect(transactionServiceSpy.addTransaction).toHaveBeenCalledWith(
        'cancelacion',
        mockSubscription.fondoId,
        mockSubscription.fondoNombre,
        mockSubscription.monto,
        mockSubscription.notificacion
      );
    }));

    it('should send cancellation notification', fakeAsync(() => {
      component.confirmCancel();
      tick();
      
      expect(notificationServiceSpy.sendNotification).toHaveBeenCalledWith(
        mockSubscription.notificacion,
        mockSubscription.fondoNombre,
        'cancelacion'
      );
    }));

    it('should close modal after completion', fakeAsync(() => {
      component.confirmCancel();
      tick();
      
      expect(component.showCancelModal).toBe(false);
      expect(component.subscriptionToCancel).toBeNull();
    }));
  });

  describe('closeCancelModal()', () => {
    beforeEach(() => {
      component.subscriptionToCancel = mockSubscription;
      component.showCancelModal = true;
    });

    it('should hide cancel modal', () => {
      component.closeCancelModal();
      
      expect(component.showCancelModal).toBe(false);
    });

    it('should clear subscriptionToCancel', () => {
      component.closeCancelModal();
      
      expect(component.subscriptionToCancel).toBeNull();
    });
  });

  describe('formatDate()', () => {
    it('should format date in Colombian locale', () => {
      const date = new Date('2024-01-15');
      const formatted = component.formatDate(date);
      
      // Check that it contains year
      expect(formatted).toContain('2024');
    });

    it('should handle Date object', () => {
      const date = new Date('2024-06-20');
      const formatted = component.formatDate(date);
      
      expect(formatted).toBeDefined();
      expect(typeof formatted).toBe('string');
    });
  });

  describe('Template rendering', () => {
    it('should display user balance', (done) => {
      component.user$.subscribe(() => {
        fixture.detectChanges();
        const compiled = fixture.nativeElement as HTMLElement;
        expect(compiled.textContent).toContain('400');
        done();
      });
    });

    it('should display subscription fund name', (done) => {
      component.user$.subscribe(() => {
        fixture.detectChanges();
        const compiled = fixture.nativeElement as HTMLElement;
        expect(compiled.textContent).toContain('FPV_BTG_PACTUAL_RECAUDADORA');
        done();
      });
    });

    it('should display subscription amount', (done) => {
      component.user$.subscribe(() => {
        fixture.detectChanges();
        const compiled = fixture.nativeElement as HTMLElement;
        expect(compiled.textContent).toContain('100');
        done();
      });
    });

    it('should have cancel button for each subscription', (done) => {
      component.user$.subscribe(() => {
        fixture.detectChanges();
        const cancelButtons = fixture.debugElement.queryAll(By.css('.btn-cancel'));
        expect(cancelButtons.length).toBeGreaterThan(0);
        done();
      });
    });

    it('should show cancel modal when showCancelModal is true', () => {
      component.subscriptionToCancel = mockSubscription;
      component.showCancelModal = true;
      fixture.detectChanges();
      
      const modal = fixture.debugElement.query(By.css('app-cancel-confirm-modal'));
      expect(modal).toBeTruthy();
    });

    it('should hide cancel modal when showCancelModal is false', () => {
      component.showCancelModal = false;
      fixture.detectChanges();
      
      const modal = fixture.debugElement.query(By.css('app-cancel-confirm-modal'));
      expect(modal).toBeFalsy();
    });

    it('should show empty state when no subscriptions', () => {
      const emptyUser: User = { ...mockUser, suscripciones: [] };
      userSubject.next(emptyUser);
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent?.toLowerCase()).toContain('no');
    });
  });

  describe('User interactions', () => {
    it('should call onCancel when cancel button is clicked', (done) => {
      spyOn(component, 'onCancel');
      
      component.user$.subscribe(() => {
        fixture.detectChanges();
        const cancelBtn = fixture.debugElement.query(By.css('.btn-cancel'));
        if (cancelBtn) {
          cancelBtn.nativeElement.click();
          expect(component.onCancel).toHaveBeenCalled();
        }
        done();
      });
    });
  });

  describe('Multiple subscriptions', () => {
    it('should display all subscriptions', () => {
      const subscription2: Subscription = {
        fondoId: 2,
        fondoNombre: 'DEUDAPRIVADA',
        monto: 50000,
        fechaSuscripcion: new Date('2024-02-01'),
        notificacion: 'sms'
      };
      
      const userWithMultiple: User = {
        ...mockUser,
        suscripciones: [mockSubscription, subscription2]
      };
      
      userSubject.next(userWithMultiple);
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('FPV_BTG_PACTUAL_RECAUDADORA');
      expect(compiled.textContent).toContain('DEUDAPRIVADA');
    });
  });
});
