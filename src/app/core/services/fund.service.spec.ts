import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FundService } from './fund.service';
import { Fund } from '../models';

describe('FundService', () => {
  let service: FundService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FundService]
    });
    service = TestBed.inject(FundService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('funds$', () => {
    it('should emit initial funds data', (done) => {
      service.funds$.subscribe(funds => {
        expect(funds.length).toBe(5);
        expect(funds[0].nombre).toBe('FPV_BTG_PACTUAL_RECAUDADORA');
        done();
      });
    });

    it('should contain funds with correct structure', (done) => {
      service.funds$.subscribe(funds => {
        funds.forEach(fund => {
          expect(fund.id).toBeDefined();
          expect(fund.nombre).toBeDefined();
          expect(fund.montoMinimo).toBeDefined();
          expect(fund.categoria).toBeDefined();
          expect(['FPV', 'FIC']).toContain(fund.categoria);
        });
        done();
      });
    });
  });

  describe('loading$', () => {
    it('should initially be false', (done) => {
      service.loading$.subscribe(loading => {
        expect(loading).toBe(false);
        done();
      });
    });
  });

  describe('getFunds()', () => {
    it('should set loading to true when called', () => {
      let loadingValue = false;
      service.loading$.subscribe(loading => loadingValue = loading);
      
      service.getFunds().subscribe();
      
      expect(loadingValue).toBe(true);
    });

    it('should return funds after delay', fakeAsync(() => {
      let result: Fund[] = [];
      
      service.getFunds().subscribe(funds => {
        result = funds;
      });
      
      expect(result.length).toBe(0);
      tick(500);
      expect(result.length).toBe(5);
    }));

    it('should return all 5 funds', fakeAsync(() => {
      let result: Fund[] = [];
      
      service.getFunds().subscribe(funds => {
        result = funds;
      });
      
      tick(500);
      
      expect(result.length).toBe(5);
      expect(result.map(f => f.id)).toEqual([1, 2, 3, 4, 5]);
    }));
  });

  describe('getFundById()', () => {
    it('should return fund when id exists', () => {
      const fund = service.getFundById(1);
      
      expect(fund).toBeDefined();
      expect(fund?.id).toBe(1);
      expect(fund?.nombre).toBe('FPV_BTG_PACTUAL_RECAUDADORA');
    });

    it('should return undefined when id does not exist', () => {
      const fund = service.getFundById(999);
      
      expect(fund).toBeUndefined();
    });

    it('should return correct fund for each id', () => {
      expect(service.getFundById(1)?.nombre).toBe('FPV_BTG_PACTUAL_RECAUDADORA');
      expect(service.getFundById(2)?.nombre).toBe('FPV_BTG_PACTUAL_ECOPETROL');
      expect(service.getFundById(3)?.nombre).toBe('DEUDAPRIVADA');
      expect(service.getFundById(4)?.nombre).toBe('FDO-ACCIONES');
      expect(service.getFundById(5)?.nombre).toBe('FPV_BTG_PACTUAL_DINAMICA');
    });
  });

  describe('setLoading()', () => {
    it('should set loading to true', (done) => {
      service.setLoading(true);
      
      service.loading$.subscribe(loading => {
        expect(loading).toBe(true);
        done();
      });
    });

    it('should set loading to false', fakeAsync(() => {
      service.setLoading(true);
      tick();
      
      service.setLoading(false);
      
      service.loading$.subscribe(loading => {
        expect(loading).toBe(false);
      });
    }));
  });

  describe('Fund data integrity', () => {
    it('should have FPV category funds', (done) => {
      service.funds$.subscribe(funds => {
        const fpvFunds = funds.filter(f => f.categoria === 'FPV');
        expect(fpvFunds.length).toBe(3);
        done();
      });
    });

    it('should have FIC category funds', (done) => {
      service.funds$.subscribe(funds => {
        const ficFunds = funds.filter(f => f.categoria === 'FIC');
        expect(ficFunds.length).toBe(2);
        done();
      });
    });

    it('should have correct minimum amounts', (done) => {
      service.funds$.subscribe(funds => {
        const fund1 = funds.find(f => f.id === 1);
        const fund4 = funds.find(f => f.id === 4);
        
        expect(fund1?.montoMinimo).toBe(75000);
        expect(fund4?.montoMinimo).toBe(250000);
        done();
      });
    });
  });
});
