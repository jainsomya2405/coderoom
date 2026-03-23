import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },
    {
        path: 'auth',
        // Only guests can access — redirect if already logged in
        canActivate: [guestGuard],
        // Lazy load — auth module loads only when needed
        loadChildren: () =>
            import('./auth/auth.routes').then(m => m.authRoutes),
    },
    {
        path: 'dashboard',
        canActivate: [authGuard],
        loadChildren: () =>
            import('./dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES),
    },
    {
        path: 'room/:id',
        // No auth guard — candidates join without login
        loadComponent: () =>
            import('./room/room.component').then(m => m.RoomComponent),
    },
    // {
    //     path: '**',
    //     loadComponent: () =>
    //         import('./shared/components/not-found/not-found.component').then(m => m.NotFoundComponent),
    // },
];