import { TestBed } from '@angular/core/testing';
import { TransactionService } from './transaction.service';
import { Transaction } from '../models';

describe('TransactionService', () => {
  let service: TransactionService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TransactionService]
    });
    service = TestBed.inject(TransactionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Initial state', () => {
    it('should have empty transactions initially', () => {
      expect(service.getTransactions()).toEqual([]);
    });

    it('should emit empty array via transactions$', (done) => {
      service.transactions$.subscribe(transactions => {
        expect(transactions).toEqual([]);
        done();
      });
    });
  });

  describe('getTransactions()', () => {
    it('should return current transactions', () => {
      expect(service.getTransactions()).toEqual([]);
    });

    it('should return transactions after adding', () => {
      service.addTransaction('apertura', 1, 'Test Fund', 100000, 'email');
      
      const transactions = service.getTransactions();
      expect(transactions.length).toBe(1);
    });
  });

  describe('addTransaction()', () => {
    it('should add apertura transaction', () => {
      const result = service.addTransaction('apertura', 1, 'Test Fund', 100000, 'email');
      
      expect(result.tipo).toBe('apertura');
      expect(result.fondoId).toBe(1);
      expect(result.fondoNombre).toBe('Test Fund');
      expect(result.monto).toBe(100000);
      expect(result.notificacion).toBe('email');
    });

    it('should add cancelacion transaction', () => {
      const result = service.addTransaction('cancelacion', 2, 'Another Fund', 200000, 'sms');
      
      expect(result.tipo).toBe('cancelacion');
      expect(result.fondoId).toBe(2);
      expect(result.fondoNombre).toBe('Another Fund');
      expect(result.monto).toBe(200000);
      expect(result.notificacion).toBe('sms');
    });

    it('should generate unique id', () => {
      const txn1 = service.addTransaction('apertura', 1, 'Fund 1', 100000, 'email');
      const txn2 = service.addTransaction('apertura', 2, 'Fund 2', 200000, 'sms');
      
      expect(txn1.id).not.toBe(txn2.id);
      expect(txn1.id).toMatch(/^TXN-/);
      expect(txn2.id).toMatch(/^TXN-/);
    });

    it('should set fecha to current date', () => {
      const before = new Date();
      const result = service.addTransaction('apertura', 1, 'Test Fund', 100000, 'email');
      const after = new Date();
      
      expect(result.fecha.getTime()).toBeGreaterThanOrEqual(before.getTime());
      expect(result.fecha.getTime()).toBeLessThanOrEqual(after.getTime());
    });

    it('should add new transactions at the beginning', () => {
      service.addTransaction('apertura', 1, 'Fund 1', 100000, 'email');
      service.addTransaction('apertura', 2, 'Fund 2', 200000, 'sms');
      
      const transactions = service.getTransactions();
      expect(transactions[0].fondoId).toBe(2);
      expect(transactions[1].fondoId).toBe(1);
    });

    it('should return the created transaction', () => {
      const result = service.addTransaction('apertura', 1, 'Test Fund', 100000, 'email');
      
      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.fecha).toBeDefined();
    });

    it('should emit updated transactions via transactions$', (done) => {
      service.addTransaction('apertura', 1, 'Test Fund', 100000, 'email');
      
      service.transactions$.subscribe(transactions => {
        expect(transactions.length).toBe(1);
        expect(transactions[0].fondoNombre).toBe('Test Fund');
        done();
      });
    });
  });

  describe('Multiple transactions', () => {
    it('should handle multiple transactions correctly', () => {
      service.addTransaction('apertura', 1, 'Fund 1', 100000, 'email');
      service.addTransaction('cancelacion', 1, 'Fund 1', 100000, 'email');
      service.addTransaction('apertura', 2, 'Fund 2', 200000, 'sms');
      
      const transactions = service.getTransactions();
      expect(transactions.length).toBe(3);
      
      // Check order (newest first)
      expect(transactions[0].fondoId).toBe(2);
      expect(transactions[1].tipo).toBe('cancelacion');
      expect(transactions[2].tipo).toBe('apertura');
    });

    it('should preserve all transaction data', () => {
      service.addTransaction('apertura', 1, 'Fund A', 75000, 'email');
      service.addTransaction('apertura', 2, 'Fund B', 125000, 'sms');
      service.addTransaction('cancelacion', 1, 'Fund A', 75000, 'email');
      
      const transactions = service.getTransactions();
      
      // Verify all transactions have correct data
      const aperturas = transactions.filter(t => t.tipo === 'apertura');
      const cancelaciones = transactions.filter(t => t.tipo === 'cancelacion');
      
      expect(aperturas.length).toBe(2);
      expect(cancelaciones.length).toBe(1);
    });
  });

  describe('Transaction ID format', () => {
    it('should generate ID with TXN prefix', () => {
      const txn = service.addTransaction('apertura', 1, 'Test', 100000, 'email');
      
      expect(txn.id.startsWith('TXN-')).toBe(true);
    });

    it('should generate ID with timestamp', () => {
      const before = Date.now();
      const txn = service.addTransaction('apertura', 1, 'Test', 100000, 'email');
      const after = Date.now();
      
      const idParts = txn.id.split('-');
      const timestamp = parseInt(idParts[1], 10);
      
      expect(timestamp).toBeGreaterThanOrEqual(before);
      expect(timestamp).toBeLessThanOrEqual(after);
    });
  });
});
