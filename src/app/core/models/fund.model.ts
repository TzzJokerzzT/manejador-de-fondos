export type FundCategory = 'FPV' | 'FIC';

export interface Fund {
  id: number;
  nombre: string;
  montoMinimo: number;
  categoria: FundCategory;
}
