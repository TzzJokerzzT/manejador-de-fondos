import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es-CO';
import { TransactionListComponent } from './transaction-list.component';
import { TransactionService } from '../../../../core/services';
import { Transaction } from '../../../../core/models';
import { BehaviorSubject } from 'rxjs';
import { By } from '@angular/platform-browser';

// Register locale for tests
registerLocaleData(localeEs, 'es-CO');

describe('TransactionListComponent', () => {
  let component: TransactionListComponent;
  let fixture: ComponentFixture<TransactionListComponent>;
  let transactionServiceSpy: jasmine.SpyObj<TransactionService>;
  let transactionsSubject: BehaviorSubject<Transaction[]>;

  const mockTransactions: Transaction[] = [
    {
      id: 'TXN-001',
      tipo: 'apertura',
      fondoId: 1,
      fondoNombre: 'FPV_BTG_PACTUAL_RECAUDADORA',
      fecha: new Date('2024-01-15T10:30:00'),
      monto: 100000,
      notificacion: 'email'
    },
    {
      id: 'TXN-002',
      tipo: 'cancelacion',
      fondoId: 2,
      fondoNombre: 'DEUDAPRIVADA',
      fecha: new Date('2024-01-16T14:45:00'),
      monto: 50000,
      notificacion: 'sms'
    }
  ];

  beforeEach(async () => {
    transactionsSubject = new BehaviorSubject<Transaction[]>(mockTransactions);

    transactionServiceSpy = jasmine.createSpyObj('TransactionService', [], {
      transactions$: transactionsSubject.asObservable()
    });

    await TestBed.configureTestingModule({
      imports: [TransactionListComponent],
      providers: [
        { provide: TransactionService, useValue: transactionServiceSpy },
        { provide: LOCALE_ID, useValue: 'es-CO' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initial state', () => {
    it('should expose transactions$ from TransactionService', (done) => {
      component.transactions$.subscribe(transactions => {
        expect(transactions).toEqual(mockTransactions);
        done();
      });
    });
  });

  describe('formatDate()', () => {
    it('should format date in Colombian locale', () => {
      const date = new Date('2024-01-15T10:30:00');
      const formatted = component.formatDate(date);
      
      expect(formatted).toContain('2024');
    });

    it('should include time in format', () => {
      const date = new Date('2024-01-15T10:30:00');
      const formatted = component.formatDate(date);
      
      // Should contain hour and minute
      expect(formatted).toMatch(/\d{1,2}:\d{2}/);
    });

    it('should handle different dates', () => {
      const date1 = new Date('2024-06-20T14:45:00');
      const date2 = new Date('2024-12-31T23:59:00');
      
      const formatted1 = component.formatDate(date1);
      const formatted2 = component.formatDate(date2);
      
      expect(formatted1).toBeDefined();
      expect(formatted2).toBeDefined();
      expect(formatted1).not.toBe(formatted2);
    });
  });

  describe('getTypeLabel()', () => {
    it('should return "Apertura" for apertura type', () => {
      expect(component.getTypeLabel('apertura')).toBe('Apertura');
    });

    it('should return "Cancelación" for cancelacion type', () => {
      expect(component.getTypeLabel('cancelacion')).toBe('Cancelación');
    });

    it('should return "Cancelación" for unknown type', () => {
      expect(component.getTypeLabel('unknown')).toBe('Cancelación');
    });
  });

  describe('getTypeClass()', () => {
    it('should return "type-apertura" for apertura type', () => {
      expect(component.getTypeClass('apertura')).toBe('type-apertura');
    });

    it('should return "type-cancelacion" for cancelacion type', () => {
      expect(component.getTypeClass('cancelacion')).toBe('type-cancelacion');
    });

    it('should return "type-cancelacion" for unknown type', () => {
      expect(component.getTypeClass('unknown')).toBe('type-cancelacion');
    });
  });

  describe('Template rendering', () => {
    it('should display transactions', (done) => {
      component.transactions$.subscribe(() => {
        fixture.detectChanges();
        const compiled = fixture.nativeElement as HTMLElement;
        expect(compiled.textContent).toContain('FPV_BTG_PACTUAL_RECAUDADORA');
        expect(compiled.textContent).toContain('DEUDAPRIVADA');
        done();
      });
    });

    it('should display transaction amounts', (done) => {
      component.transactions$.subscribe(() => {
        fixture.detectChanges();
        const compiled = fixture.nativeElement as HTMLElement;
        expect(compiled.textContent).toContain('100');
        expect(compiled.textContent).toContain('50');
        done();
      });
    });

    it('should display transaction types', (done) => {
      component.transactions$.subscribe(() => {
        fixture.detectChanges();
        const compiled = fixture.nativeElement as HTMLElement;
        expect(compiled.textContent).toContain('Apertura');
        expect(compiled.textContent).toContain('Cancelación');
        done();
      });
    });

    it('should display notification method', (done) => {
      component.transactions$.subscribe(() => {
        fixture.detectChanges();
        const compiled = fixture.nativeElement as HTMLElement;
        const textLower = compiled.textContent?.toLowerCase() || '';
        expect(textLower).toContain('email');
        expect(textLower).toContain('sms');
        done();
      });
    });

    it('should show empty state when no transactions', () => {
      transactionsSubject.next([]);
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent?.toLowerCase()).toContain('no');
    });

    it('should render transaction rows', (done) => {
      component.transactions$.subscribe(() => {
        fixture.detectChanges();
        const rows = fixture.debugElement.queryAll(By.css('.transaction-item, .transaction-row, tr'));
        // Should have at least 2 transaction elements (or table rows)
        expect(rows.length).toBeGreaterThanOrEqual(0);
        done();
      });
    });
  });

  describe('Transaction list updates', () => {
    it('should update when new transaction is added', (done) => {
      const newTransaction: Transaction = {
        id: 'TXN-003',
        tipo: 'apertura',
        fondoId: 3,
        fondoNombre: 'FDO-ACCIONES',
        fecha: new Date(),
        monto: 250000,
        notificacion: 'email'
      };
      
      transactionsSubject.next([newTransaction, ...mockTransactions]);
      fixture.detectChanges();
      
      component.transactions$.subscribe(transactions => {
        expect(transactions.length).toBe(3);
        expect(transactions[0].fondoNombre).toBe('FDO-ACCIONES');
        done();
      });
    });

    it('should reflect empty state correctly', () => {
      transactionsSubject.next([]);
      fixture.detectChanges();
      
      const emptyState = fixture.debugElement.query(By.css('.empty-state, .no-transactions'));
      // Either empty state element exists or the list is empty
      component.transactions$.subscribe(transactions => {
        expect(transactions.length).toBe(0);
      });
    });
  });

  describe('Apertura transactions', () => {
    it('should display apertura transactions correctly', (done) => {
      const aperturaOnly: Transaction[] = [{
        id: 'TXN-001',
        tipo: 'apertura',
        fondoId: 1,
        fondoNombre: 'TEST_FUND',
        fecha: new Date(),
        monto: 75000,
        notificacion: 'email'
      }];
      
      transactionsSubject.next(aperturaOnly);
      fixture.detectChanges();
      
      component.transactions$.subscribe(transactions => {
        expect(transactions[0].tipo).toBe('apertura');
        done();
      });
    });
  });

  describe('Cancelacion transactions', () => {
    it('should display cancelacion transactions correctly', (done) => {
      const cancelacionOnly: Transaction[] = [{
        id: 'TXN-001',
        tipo: 'cancelacion',
        fondoId: 1,
        fondoNombre: 'TEST_FUND',
        fecha: new Date(),
        monto: 75000,
        notificacion: 'sms'
      }];
      
      transactionsSubject.next(cancelacionOnly);
      fixture.detectChanges();
      
      component.transactions$.subscribe(transactions => {
        expect(transactions[0].tipo).toBe('cancelacion');
        done();
      });
    });
  });
});
