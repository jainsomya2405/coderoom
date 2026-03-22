import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

// Functional interceptor — registered in app.config.ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);

    // Only add withCredentials to our API calls, not third-party
    const isApiCall = req.url.startsWith(environment.apiUrl);
    const apiReq = isApiCall
        ? req.clone({ withCredentials: true })
        : req;

    return next(apiReq).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 401) {
                // Token expired or invalid — redirect to login
                router.navigate(['/auth/login']);
            }

            if (error.status === 0) {
                // Network error — server unreachable
                console.error('Network error — is the backend running?');
            }

            // Re-throw so components can handle it
            return throwError(() => error);
        })
    );
};