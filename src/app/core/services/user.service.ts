import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, Subscription, Fund, NotificationMethod } from '../models';

@Injectable()
export class UserService {
  private readonly INITIAL_BALANCE = 500000; // COP $500.000
  private readonly STORAGE_KEY = 'mdf_user';

  private userSubject = new BehaviorSubject<User>(this.loadFromStorage());

  private loadFromStorage(): User {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        const user = JSON.parse(stored);
        // Convert date strings back to Date objects
        user.suscripciones = user.suscripciones.map((sub: Subscription) => ({
          ...sub,
          fechaSuscripcion: new Date(sub.fechaSuscripcion),
        }));
        return user;
      } catch {
        return this.getDefaultUser();
      }
    }
    return this.getDefaultUser();
  }

  private getDefaultUser(): User {
    return {
      id: '1',
      nombre: 'Alexis Buelvas',
      saldo: this.INITIAL_BALANCE,
      suscripciones: [],
    };
  }

  private saveToStorage(user: User): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
  }

  /**
   * Resets the user state to default values and clears localStorage.
   * Useful for testing to ensure clean state between tests.
   */
  resetState(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.userSubject.next(this.getDefaultUser());
  }

  user$ = this.userSubject.asObservable();

  getUser(): User {
    return this.userSubject.getValue();
  }

  getSaldo(): number {
    return this.userSubject.getValue().saldo;
  }

  getSuscripciones(): Subscription[] {
    return this.userSubject.getValue().suscripciones;
  }

  isSubscribedToFund(fondoId: number): boolean {
    return this.userSubject
      .getValue()
      .suscripciones.some((sub) => sub.fondoId === fondoId);
  }

  canSubscribe(
    fund: Fund,
    monto: number,
  ): { canSubscribe: boolean; error?: string } {
    const user = this.userSubject.getValue();

    if (this.isSubscribedToFund(fund.id)) {
      return {
        canSubscribe: false,
        error: `Ya está suscrito al fondo ${fund.nombre}`,
      };
    }

    if (monto < fund.montoMinimo) {
      return {
        canSubscribe: false,
        error: `El monto mínimo para ${fund.nombre} es COP $${fund.montoMinimo.toLocaleString('es-CO')}`,
      };
    }

    if (user.saldo < monto) {
      return {
        canSubscribe: false,
        error: `No tiene saldo disponible para vincularse al fondo ${fund.nombre}`,
      };
    }

    return { canSubscribe: true };
  }

  subscribe(fund: Fund, monto: number, notificacion: NotificationMethod): void {
    const user = this.userSubject.getValue();

    const newSubscription: Subscription = {
      fondoId: fund.id,
      fondoNombre: fund.nombre,
      monto,
      fechaSuscripcion: new Date(),
      notificacion,
    };

    const newUser = {
      ...user,
      saldo: user.saldo - monto,
      suscripciones: [...user.suscripciones, newSubscription],
    };

    this.userSubject.next(newUser);
    this.saveToStorage(newUser);
  }

  cancelSubscription(fondoId: number): Subscription | undefined {
    const user = this.userSubject.getValue();
    const subscription = user.suscripciones.find(
      (sub) => sub.fondoId === fondoId,
    );

    if (!subscription) {
      return undefined;
    }

    const updatedUser = {
      ...user,
      saldo: user.saldo + subscription.monto,
      suscripciones: user.suscripciones.filter(
        (sub) => sub.fondoId !== fondoId,
      ),
    };

    this.userSubject.next(updatedUser);
    this.saveToStorage(updatedUser);

    return subscription;
  }
}
