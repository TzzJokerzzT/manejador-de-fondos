import { ApplicationConfig, provideZoneChangeDetection, LOCALE_ID } from '@angular/core';
import { provideRouter, withViewTransitions } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es-CO';

import { routes } from './app.routes';
import { errorInterceptor, loadingInterceptor } from './core/interceptors';
import { UserService, TransactionService } from './core/services';

// Registrar locale español Colombia para formato de números
registerLocaleData(localeEs, 'es-CO');

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withViewTransitions()),
    provideHttpClient(
      withInterceptors([errorInterceptor, loadingInterceptor])
    ),
    { provide: LOCALE_ID, useValue: 'es-CO' },
    UserService,
    TransactionService
  ]
};
