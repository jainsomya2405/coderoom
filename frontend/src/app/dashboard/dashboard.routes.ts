import { Routes } from '@angular/router';
import { RoomListComponent } from './room-list/room-list.component';

export const DASHBOARD_ROUTES: Routes = [
    {
        path: '',
        component: RoomListComponent
    }
];