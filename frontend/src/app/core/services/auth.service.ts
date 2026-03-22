import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { IUser, ApiResponse } from '../types';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Use inject() — modern Angular, no constructor injection
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly API = `${environment.apiUrl}/auth`;

  // Angular Signal — reactive state without RxJS Subject
  private _user = signal<IUser | null>(null);

  // Public computed — readonly to external consumers
  readonly user = computed(() => this._user());
  readonly isAuthenticated = computed(() => !!this._user());

  register(payload: { email: string; password: string; name: string }): Observable<ApiResponse<IUser>> {
    return this.http.post<ApiResponse<IUser>>(`${this.API}/register`, payload, { withCredentials: true })
      .pipe(tap(res => { if (res.data) this._user.set(res.data); }));
  }

  login(payload: { email: string; password: string }): Observable<ApiResponse<IUser>> {
    return this.http.post<ApiResponse<IUser>>(`${this.API}/login`, payload, { withCredentials: true })
      .pipe(tap(res => { if (res.data) this._user.set(res.data); }));
  }

  logout(): void {
    this.http.post(`${this.API}/logout`, {}, { withCredentials: true })
      .subscribe(() => {
        this._user.set(null);
        this.router.navigate(['/auth/login']);
      });
  }

  // Called on app startup to restore session from cookie
  restoreSession(): Observable<ApiResponse<IUser>> {
    return this.http.get<ApiResponse<IUser>>(`${this.API}/me`, { withCredentials: true })
      .pipe(tap(res => { if (res.data) this._user.set(res.data); }));
  }
}