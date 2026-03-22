import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Functional guard — Angular 17 pattern, no class needed
export const authGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.isAuthenticated()) {
        return true;
    }
    // Preserve the URL they tried to visit for redirect after login
    return router.createUrlTree(['/auth/login']);
};

export const guestGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    return auth.isAuthenticated()
        ? router.createUrlTree(['/dashboard'])
        : true;
};