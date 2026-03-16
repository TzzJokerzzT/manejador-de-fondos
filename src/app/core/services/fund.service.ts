import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, delay } from 'rxjs';
import { Fund } from '../models';

@Injectable({
  providedIn: 'root'
})
export class FundService {
  private readonly FUNDS_DATA: Fund[] = [
    { id: 1, nombre: 'FPV_BTG_PACTUAL_RECAUDADORA', montoMinimo: 75000, categoria: 'FPV' },
    { id: 2, nombre: 'FPV_BTG_PACTUAL_ECOPETROL', montoMinimo: 125000, categoria: 'FPV' },
    { id: 3, nombre: 'DEUDAPRIVADA', montoMinimo: 50000, categoria: 'FIC' },
    { id: 4, nombre: 'FDO-ACCIONES', montoMinimo: 250000, categoria: 'FIC' },
    { id: 5, nombre: 'FPV_BTG_PACTUAL_DINAMICA', montoMinimo: 100000, categoria: 'FPV' }
  ];

  private fundsSubject = new BehaviorSubject<Fund[]>(this.FUNDS_DATA);
  private loadingSubject = new BehaviorSubject<boolean>(false);

  funds$ = this.fundsSubject.asObservable();
  loading$ = this.loadingSubject.asObservable();

  getFunds(): Observable<Fund[]> {
    this.loadingSubject.next(true);
    return of(this.FUNDS_DATA).pipe(
      delay(500) // Simular latencia de red
    );
  }

  getFundById(id: number): Fund | undefined {
    return this.FUNDS_DATA.find(fund => fund.id === id);
  }

  setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }
}
