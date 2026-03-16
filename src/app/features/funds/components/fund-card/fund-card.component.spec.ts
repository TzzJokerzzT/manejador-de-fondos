import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FundCardComponent } from './fund-card.component';
import { Fund } from '../../../../core/models';
import { By } from '@angular/platform-browser';

describe('FundCardComponent', () => {
  let component: FundCardComponent;
  let fixture: ComponentFixture<FundCardComponent>;

  const mockFund: Fund = {
    id: 1,
    nombre: 'FPV_BTG_PACTUAL_RECAUDADORA',
    montoMinimo: 75000,
    categoria: 'FPV'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FundCardComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(FundCardComponent);
    component = fixture.componentInstance;
    component.fund = mockFund;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Input bindings', () => {
    it('should receive fund input', () => {
      expect(component.fund).toEqual(mockFund);
    });

    it('should have isSubscribed default to false', () => {
      expect(component.isSubscribed).toBe(false);
    });

    it('should receive isSubscribed input', () => {
      component.isSubscribed = true;
      fixture.detectChanges();
      expect(component.isSubscribed).toBe(true);
    });
  });

  describe('Output bindings', () => {
    it('should emit fund on subscribe click', () => {
      spyOn(component.subscribe, 'emit');
      
      component.onSubscribe();
      
      expect(component.subscribe.emit).toHaveBeenCalledWith(mockFund);
    });
  });

  describe('getCategoryClass()', () => {
    it('should return category-fpv for FPV funds', () => {
      component.fund = { ...mockFund, categoria: 'FPV' };
      expect(component.getCategoryClass()).toBe('category-fpv');
    });

    it('should return category-fic for FIC funds', () => {
      component.fund = { ...mockFund, categoria: 'FIC' };
      expect(component.getCategoryClass()).toBe('category-fic');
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

    it('should display category', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('FPV');
    });

    it('should show subscribe button when not subscribed', () => {
      component.isSubscribed = false;
      fixture.detectChanges();
      
      const button = fixture.debugElement.query(By.css('button'));
      expect(button).toBeTruthy();
    });

    it('should show subscribed badge when subscribed', () => {
      component.isSubscribed = true;
      fixture.detectChanges();
      
      const badge = fixture.debugElement.query(By.css('.subscribed-badge'));
      expect(badge).toBeTruthy();
    });
  });

  describe('User interactions', () => {
    it('should call onSubscribe when button is clicked', () => {
      spyOn(component, 'onSubscribe');
      
      const button = fixture.debugElement.query(By.css('button'));
      button.nativeElement.click();
      
      expect(component.onSubscribe).toHaveBeenCalled();
    });

    it('should not emit when already subscribed', () => {
      component.isSubscribed = true;
      fixture.detectChanges();
      
      spyOn(component.subscribe, 'emit');
      
      // When subscribed, the button is replaced with a badge, so no click should be possible
      const badge = fixture.debugElement.query(By.css('.subscribed-badge'));
      expect(badge).toBeTruthy();
      
      // Verify no button exists
      const button = fixture.debugElement.query(By.css('button'));
      expect(button).toBeFalsy();
      
      // emit should never be called since there's no button to click
      expect(component.subscribe.emit).not.toHaveBeenCalled();
    });
  });
});
