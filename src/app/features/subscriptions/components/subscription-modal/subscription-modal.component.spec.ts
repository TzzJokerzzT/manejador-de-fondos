import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es-CO';
import { ReactiveFormsModule } from '@angular/forms';
import { SubscriptionModalComponent } from './subscription-modal.component';
import { UserService, TransactionService, NotificationService } from '../../../../core/services';
import { Fund } from '../../../../core/models';
import { of, delay } from 'rxjs';
import { By } from '@angular/platform-browser';

// Register locale for tests
registerLocaleData(localeEs, 'es-CO');

describe('SubscriptionModalComponent', () => {
  let component: SubscriptionModalComponent;
  let fixture: ComponentFixture<SubscriptionModalComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let transactionServiceSpy: jasmine.SpyObj<TransactionService>;
  let notificationServiceSpy: jasmine.SpyObj<NotificationService>;

  const mockFund: Fund = {
    id: 1,
    nombre: 'FPV_BTG_PACTUAL_RECAUDADORA',
    montoMinimo: 75000,
    categoria: 'FPV'
  };

  beforeEach(async () => {
    userServiceSpy = jasmine.createSpyObj('UserService', ['getSaldo', 'canSubscribe', 'subscribe']);
    transactionServiceSpy = jasmine.createSpyObj('TransactionService', ['addTransaction']);
    notificationServiceSpy = jasmine.createSpyObj('NotificationService', ['sendNotification']);

    userServiceSpy.getSaldo.and.returnValue(500000);
    userServiceSpy.canSubscribe.and.returnValue({ canSubscribe: true });
    notificationServiceSpy.sendNotification.and.returnValue(of(true));

    await TestBed.configureTestingModule({
      imports: [SubscriptionModalComponent, ReactiveFormsModule],
      providers: [
        { provide: UserService, useValue: userServiceSpy },
        { provide: TransactionService, useValue: transactionServiceSpy },
        { provide: NotificationService, useValue: notificationServiceSpy },
        { provide: LOCALE_ID, useValue: 'es-CO' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SubscriptionModalComponent);
    component = fixture.componentInstance;
    component.fund = mockFund;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should initialize form with fund minimum amount', () => {
      expect(component.subscriptionForm.get('monto')?.value).toBe(75000);
    });

    it('should initialize form with email as default notification', () => {
      expect(component.subscriptionForm.get('notificacion')?.value).toBe('email');
    });

    it('should get user balance on init', () => {
      expect(userServiceSpy.getSaldo).toHaveBeenCalled();
      expect(component.userBalance).toBe(500000);
    });
  });

  describe('Form validation', () => {
    it('should be invalid when monto is below minimum', () => {
      component.subscriptionForm.get('monto')?.setValue(50000);
      expect(component.subscriptionForm.valid).toBe(false);
    });

    it('should be valid when monto is at minimum', () => {
      component.subscriptionForm.get('monto')?.setValue(75000);
      expect(component.subscriptionForm.valid).toBe(true);
    });

    it('should be valid when monto is above minimum', () => {
      component.subscriptionForm.get('monto')?.setValue(100000);
      expect(component.subscriptionForm.valid).toBe(true);
    });

    it('should be invalid without monto', () => {
      component.subscriptionForm.get('monto')?.setValue(null);
      expect(component.subscriptionForm.valid).toBe(false);
    });

    it('should be invalid without notificacion', () => {
      component.subscriptionForm.get('notificacion')?.setValue(null);
      expect(component.subscriptionForm.valid).toBe(false);
    });
  });

  describe('Form controls', () => {
    it('should return monto control', () => {
      expect(component.montoControl).toBe(component.subscriptionForm.get('monto'));
    });

    it('should return notificacion control', () => {
      expect(component.notificacionControl).toBe(component.subscriptionForm.get('notificacion'));
    });
  });

  describe('onSubmit()', () => {
    it('should not submit when form is invalid', () => {
      component.subscriptionForm.get('monto')?.setValue(50000);
      
      component.onSubmit();
      
      expect(userServiceSpy.subscribe).not.toHaveBeenCalled();
    });

    it('should mark all fields as touched when form is invalid', () => {
      component.subscriptionForm.get('monto')?.setValue(50000);
      
      component.onSubmit();
      
      expect(component.subscriptionForm.touched).toBe(true);
    });

    it('should validate subscription before proceeding', fakeAsync(() => {
      component.subscriptionForm.setValue({ monto: 100000, notificacion: 'email' });
      
      component.onSubmit();
      tick();
      
      expect(userServiceSpy.canSubscribe).toHaveBeenCalledWith(mockFund, 100000);
    }));

    it('should show error when canSubscribe returns false', fakeAsync(() => {
      userServiceSpy.canSubscribe.and.returnValue({ 
        canSubscribe: false, 
        error: 'Insufficient balance' 
      });
      component.subscriptionForm.setValue({ monto: 100000, notificacion: 'email' });
      
      component.onSubmit();
      tick();
      
      expect(component.errorMessage).toBe('Insufficient balance');
      expect(component.isSubmitting).toBe(false);
    }));

    it('should call userService.subscribe on success', fakeAsync(() => {
      component.subscriptionForm.setValue({ monto: 100000, notificacion: 'email' });
      
      component.onSubmit();
      tick();
      
      expect(userServiceSpy.subscribe).toHaveBeenCalledWith(mockFund, 100000, 'email');
    }));

    it('should call transactionService.addTransaction on success', fakeAsync(() => {
      component.subscriptionForm.setValue({ monto: 100000, notificacion: 'sms' });
      
      component.onSubmit();
      tick();
      
      expect(transactionServiceSpy.addTransaction).toHaveBeenCalledWith(
        'apertura', mockFund.id, mockFund.nombre, 100000, 'sms'
      );
    }));

    it('should send notification on success', fakeAsync(() => {
      component.subscriptionForm.setValue({ monto: 100000, notificacion: 'email' });
      
      component.onSubmit();
      tick();
      
      expect(notificationServiceSpy.sendNotification).toHaveBeenCalledWith(
        'email', mockFund.nombre, 'suscripcion'
      );
    }));

    it('should emit subscribed and close events on success', fakeAsync(() => {
      spyOn(component.subscribed, 'emit');
      spyOn(component.close, 'emit');
      component.subscriptionForm.setValue({ monto: 100000, notificacion: 'email' });
      
      component.onSubmit();
      tick();
      
      expect(component.subscribed.emit).toHaveBeenCalled();
      expect(component.close.emit).toHaveBeenCalled();
    }));

    it('should set isSubmitting to true during submission', fakeAsync(() => {
      // Use a delayed response to test isSubmitting state
      notificationServiceSpy.sendNotification.and.returnValue(of(true).pipe(delay(100)));
      component.subscriptionForm.setValue({ monto: 100000, notificacion: 'email' });
      
      component.onSubmit();
      expect(component.isSubmitting).toBe(true);
      
      tick(100);
      expect(component.isSubmitting).toBe(false);
    }));
  });

  describe('onClose()', () => {
    it('should emit close event', () => {
      spyOn(component.close, 'emit');
      
      component.onClose();
      
      expect(component.close.emit).toHaveBeenCalled();
    });
  });

  describe('onOverlayClick()', () => {
    it('should close modal when clicking on overlay', () => {
      spyOn(component, 'onClose');
      
      const mockEvent = {
        target: {
          classList: {
            contains: (className: string) => className === 'modal-overlay'
          }
        }
      } as unknown as MouseEvent;
      
      component.onOverlayClick(mockEvent);
      
      expect(component.onClose).toHaveBeenCalled();
    });

    it('should not close modal when clicking inside modal', () => {
      spyOn(component, 'onClose');
      
      const mockEvent = {
        target: {
          classList: {
            contains: (className: string) => false
          }
        }
      } as unknown as MouseEvent;
      
      component.onOverlayClick(mockEvent);
      
      expect(component.onClose).not.toHaveBeenCalled();
    });
  });

  describe('Template rendering', () => {
    it('should display fund name', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('FPV_BTG_PACTUAL_RECAUDADORA');
    });

    it('should display minimum amount', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('75');
    });

    it('should have monto input', () => {
      const montoInput = fixture.debugElement.query(By.css('input[formControlName="monto"]'));
      expect(montoInput).toBeTruthy();
    });

    it('should have notification radio buttons', () => {
      const emailRadio = fixture.debugElement.query(By.css('input[value="email"]'));
      const smsRadio = fixture.debugElement.query(By.css('input[value="sms"]'));
      expect(emailRadio).toBeTruthy();
      expect(smsRadio).toBeTruthy();
    });

    it('should have submit and cancel buttons', () => {
      const submitBtn = fixture.debugElement.query(By.css('button[type="submit"]'));
      const cancelBtn = fixture.debugElement.query(By.css('.btn-cancel'));
      expect(submitBtn).toBeTruthy();
      expect(cancelBtn).toBeTruthy();
    });

    it('should display error message when present', () => {
      component.errorMessage = 'Test error';
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Test error');
    });
  });

  describe('SMS notification', () => {
    it('should allow selecting SMS notification', fakeAsync(() => {
      component.subscriptionForm.get('notificacion')?.setValue('sms');
      component.subscriptionForm.get('monto')?.setValue(100000);
      
      component.onSubmit();
      tick();
      
      expect(userServiceSpy.subscribe).toHaveBeenCalledWith(mockFund, 100000, 'sms');
    }));
  });
});
