import { TestBed } from '@angular/core/testing';
import { UserService } from './user.service';
import { Fund } from '../models';

describe('UserService', () => {
  let service: UserService;

  const mockFund: Fund = {
    id: 1,
    nombre: 'FPV_BTG_PACTUAL_RECAUDADORA',
    montoMinimo: 75000,
    categoria: 'FPV'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserService]
    });
    service = TestBed.inject(UserService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Initial state', () => {
    it('should have initial balance of 500000', () => {
      expect(service.getSaldo()).toBe(500000);
    });

    it('should have empty subscriptions initially', () => {
      expect(service.getSuscripciones()).toEqual([]);
    });

    it('should emit initial user data', (done) => {
      service.user$.subscribe(user => {
        expect(user.id).toBe('1');
        expect(user.nombre).toBe('Usuario Demo');
        expect(user.saldo).toBe(500000);
        expect(user.suscripciones).toEqual([]);
        done();
      });
    });
  });

  describe('getUser()', () => {
    it('should return current user', () => {
      const user = service.getUser();
      
      expect(user).toBeDefined();
      expect(user.id).toBe('1');
      expect(user.nombre).toBe('Usuario Demo');
    });
  });

  describe('getSaldo()', () => {
    it('should return current balance', () => {
      expect(service.getSaldo()).toBe(500000);
    });

    it('should return updated balance after subscription', () => {
      service.subscribe(mockFund, 100000, 'email');
      
      expect(service.getSaldo()).toBe(400000);
    });
  });

  describe('getSuscripciones()', () => {
    it('should return empty array initially', () => {
      expect(service.getSuscripciones()).toEqual([]);
    });

    it('should return subscriptions after subscribing', () => {
      service.subscribe(mockFund, 100000, 'email');
      
      const subs = service.getSuscripciones();
      expect(subs.length).toBe(1);
      expect(subs[0].fondoId).toBe(1);
    });
  });

  describe('isSubscribedToFund()', () => {
    it('should return false when not subscribed', () => {
      expect(service.isSubscribedToFund(1)).toBe(false);
    });

    it('should return true when subscribed', () => {
      service.subscribe(mockFund, 100000, 'email');
      
      expect(service.isSubscribedToFund(1)).toBe(true);
    });

    it('should return false for different fund id', () => {
      service.subscribe(mockFund, 100000, 'email');
      
      expect(service.isSubscribedToFund(2)).toBe(false);
    });
  });

  describe('canSubscribe()', () => {
    it('should return true when user can subscribe', () => {
      const result = service.canSubscribe(mockFund, 100000);
      
      expect(result.canSubscribe).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should return false when already subscribed', () => {
      service.subscribe(mockFund, 100000, 'email');
      
      const result = service.canSubscribe(mockFund, 100000);
      
      expect(result.canSubscribe).toBe(false);
      expect(result.error).toContain('Ya está suscrito');
    });

    it('should return false when amount is below minimum', () => {
      const result = service.canSubscribe(mockFund, 50000);
      
      expect(result.canSubscribe).toBe(false);
      expect(result.error).toContain('monto mínimo');
    });

    it('should return false when insufficient balance', () => {
      const expensiveFund: Fund = {
        id: 99,
        nombre: 'EXPENSIVE_FUND',
        montoMinimo: 100000,
        categoria: 'FPV'
      };
      
      const result = service.canSubscribe(expensiveFund, 600000);
      
      expect(result.canSubscribe).toBe(false);
      expect(result.error).toContain('No tiene saldo disponible');
    });

    it('should allow subscription at exact minimum amount', () => {
      const result = service.canSubscribe(mockFund, 75000);
      
      expect(result.canSubscribe).toBe(true);
    });

    it('should allow subscription using entire balance', () => {
      const result = service.canSubscribe(mockFund, 500000);
      
      expect(result.canSubscribe).toBe(true);
    });
  });

  describe('subscribe()', () => {
    it('should create subscription with correct data', () => {
      service.subscribe(mockFund, 100000, 'email');
      
      const subs = service.getSuscripciones();
      expect(subs.length).toBe(1);
      expect(subs[0].fondoId).toBe(1);
      expect(subs[0].fondoNombre).toBe('FPV_BTG_PACTUAL_RECAUDADORA');
      expect(subs[0].monto).toBe(100000);
      expect(subs[0].notificacion).toBe('email');
      expect(subs[0].fechaSuscripcion).toBeInstanceOf(Date);
    });

    it('should deduct amount from balance', () => {
      const initialBalance = service.getSaldo();
      
      service.subscribe(mockFund, 100000, 'email');
      
      expect(service.getSaldo()).toBe(initialBalance - 100000);
    });

    it('should support SMS notification', () => {
      service.subscribe(mockFund, 100000, 'sms');
      
      const subs = service.getSuscripciones();
      expect(subs[0].notificacion).toBe('sms');
    });

    it('should allow multiple subscriptions to different funds', () => {
      const fund2: Fund = {
        id: 2,
        nombre: 'FPV_BTG_PACTUAL_ECOPETROL',
        montoMinimo: 125000,
        categoria: 'FPV'
      };
      
      service.subscribe(mockFund, 100000, 'email');
      service.subscribe(fund2, 150000, 'sms');
      
      expect(service.getSuscripciones().length).toBe(2);
      expect(service.getSaldo()).toBe(250000);
    });

    it('should emit updated user via user$', (done) => {
      service.subscribe(mockFund, 100000, 'email');
      
      service.user$.subscribe(user => {
        expect(user.saldo).toBe(400000);
        expect(user.suscripciones.length).toBe(1);
        done();
      });
    });
  });

  describe('cancelSubscription()', () => {
    beforeEach(() => {
      service.subscribe(mockFund, 100000, 'email');
    });

    it('should remove subscription', () => {
      service.cancelSubscription(1);
      
      expect(service.getSuscripciones().length).toBe(0);
      expect(service.isSubscribedToFund(1)).toBe(false);
    });

    it('should refund amount to balance', () => {
      service.cancelSubscription(1);
      
      expect(service.getSaldo()).toBe(500000);
    });

    it('should return cancelled subscription', () => {
      const result = service.cancelSubscription(1);
      
      expect(result).toBeDefined();
      expect(result?.fondoId).toBe(1);
      expect(result?.monto).toBe(100000);
    });

    it('should return undefined when subscription not found', () => {
      const result = service.cancelSubscription(999);
      
      expect(result).toBeUndefined();
    });

    it('should not affect other subscriptions', () => {
      const fund2: Fund = {
        id: 2,
        nombre: 'FPV_BTG_PACTUAL_ECOPETROL',
        montoMinimo: 125000,
        categoria: 'FPV'
      };
      service.subscribe(fund2, 150000, 'sms');
      
      service.cancelSubscription(1);
      
      expect(service.getSuscripciones().length).toBe(1);
      expect(service.isSubscribedToFund(2)).toBe(true);
      expect(service.getSaldo()).toBe(350000);
    });

    it('should emit updated user via user$', (done) => {
      service.cancelSubscription(1);
      
      service.user$.subscribe(user => {
        expect(user.saldo).toBe(500000);
        expect(user.suscripciones.length).toBe(0);
        done();
      });
    });
  });
});
