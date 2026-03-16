import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  // Aquí se podría agregar un servicio de loading global si se necesita
  // Por ahora solo se documenta para uso futuro con HttpClient
  
  return next(req).pipe(
    finalize(() => {
      // Se ejecuta cuando la petición termina (éxito o error)
    })
  );
};
