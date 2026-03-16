import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es-CO';
import { CancelConfirmModalComponent } from './cancel-confirm-modal.component';
import { Subscription } from '../../../../core/models';
import { By } from '@angular/platform-browser';

// Register locale for tests
registerLocaleData(localeEs, 'es-CO');

describe('CancelConfirmModalComponent', () => {
  let component: CancelConfirmModalComponent;
  let fixture: ComponentFixture<CancelConfirmModalComponent>;

  const mockSubscription: Subscription = {
    fondoId: 1,
    fondoNombre: 'FPV_BTG_PACTUAL_RECAUDADORA',
    monto: 100000,
    fechaSuscripcion: new Date('2024-01-15'),
    notificacion: 'email'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CancelConfirmModalComponent],
      providers: [{ provide: LOCALE_ID, useValue: 'es-CO' }]
    }).compileComponents();

    fixture = TestBed.createComponent(CancelConfirmModalComponent);
    component = fixture.componentInstance;
    component.subscription = mockSubscription;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Input bindings', () => {
    it('should receive subscription input', () => {
      expect(component.subscription).toEqual(mockSubscription);
    });
  });

  describe('Output bindings', () => {
    it('should emit confirm event on confirmation', () => {
      spyOn(component.confirm, 'emit');
      
      component.onConfirm();
      
      expect(component.confirm.emit).toHaveBeenCalled();
    });

    it('should emit cancel event on cancellation', () => {
      spyOn(component.cancel, 'emit');
      
      component.onCancel();
      
      expect(component.cancel.emit).toHaveBeenCalled();
    });
  });

  describe('onConfirm()', () => {
    it('should set isProcessing to true', () => {
      component.onConfirm();
      
      expect(component.isProcessing).toBe(true);
    });

    it('should emit confirm event', () => {
      spyOn(component.confirm, 'emit');
      
      component.onConfirm();
      
      expect(component.confirm.emit).toHaveBeenCalled();
    });
  });

  describe('onCancel()', () => {
    it('should emit cancel event', () => {
      spyOn(component.cancel, 'emit');
      
      component.onCancel();
      
      expect(component.cancel.emit).toHaveBeenCalled();
    });
  });

  describe('onOverlayClick()', () => {
    it('should emit cancel when clicking on overlay', () => {
      spyOn(component.cancel, 'emit');
      
      const mockEvent = {
        target: {
          classList: {
            contains: (className: string) => className === 'modal-overlay'
          }
        }
      } as unknown as MouseEvent;
      
      component.onOverlayClick(mockEvent);
      
      expect(component.cancel.emit).toHaveBeenCalled();
    });

    it('should not emit cancel when clicking inside modal', () => {
      spyOn(component.cancel, 'emit');
      
      const mockEvent = {
        target: {
          classList: {
            contains: (className: string) => false
          }
        }
      } as unknown as MouseEvent;
      
      component.onOverlayClick(mockEvent);
      
      expect(component.cancel.emit).not.toHaveBeenCalled();
    });
  });

  describe('Template rendering', () => {
    it('should display subscription fund name', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('FPV_BTG_PACTUAL_RECAUDADORA');
    });

    it('should display subscription amount', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('100');
    });

    it('should have confirm button', () => {
      const confirmBtn = fixture.debugElement.query(By.css('.btn-confirm'));
      expect(confirmBtn).toBeTruthy();
    });

    it('should have cancel button', () => {
      const cancelBtn = fixture.debugElement.query(By.css('.btn-cancel'));
      expect(cancelBtn).toBeTruthy();
    });
  });

  describe('User interactions', () => {
    it('should call onConfirm when confirm button is clicked', () => {
      spyOn(component, 'onConfirm');
      
      const confirmBtn = fixture.debugElement.query(By.css('.btn-confirm'));
      confirmBtn.nativeElement.click();
      
      expect(component.onConfirm).toHaveBeenCalled();
    });

    it('should call onCancel when cancel button is clicked', () => {
      spyOn(component, 'onCancel');
      
      const cancelBtn = fixture.debugElement.query(By.css('.btn-cancel'));
      cancelBtn.nativeElement.click();
      
      expect(component.onCancel).toHaveBeenCalled();
    });
  });

  describe('isProcessing state', () => {
    it('should initially be false', () => {
      expect(component.isProcessing).toBe(false);
    });

    it('should become true after onConfirm', () => {
      component.onConfirm();
      expect(component.isProcessing).toBe(true);
    });
  });
});
