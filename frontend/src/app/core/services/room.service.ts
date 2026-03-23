import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { IRoom, ApiResponse, SupportedLanguage } from '../types';

@Injectable({ providedIn: 'root' })
export class RoomService {
  private http = inject(HttpClient);
  private readonly API = `${environment.apiUrl}/rooms`;

  private _rooms = signal<IRoom[]>([]);
  private _loading = signal(false);

  readonly rooms = computed(() => this._rooms());
  readonly loading = computed(() => this._loading());
  readonly activeRooms = computed(() =>
    this._rooms().filter(r => r.isActive)
  );

  loadRooms(): void {
    this._loading.set(true);
    this.http.get<ApiResponse<IRoom[]>>(this.API).subscribe({
      next: (res) => {
        this._rooms.set(res.data ?? []);
        this._loading.set(false);
      },
      error: () => this._loading.set(false),
    });
  }

  createRoom(payload: { title: string; language: SupportedLanguage }) {
    return this.http.post<ApiResponse<IRoom>>(this.API, payload).pipe(
      tap(res => {
        if (res.data) {
          // Optimistic update — add to list immediately
          this._rooms.update(rooms => [res.data!, ...rooms]);
        }
      })
    );
  }

  deleteRoom(id: string) {
    return this.http.delete<ApiResponse<null>>(`${this.API}/${id}`).pipe(
      tap(() => {
        this._rooms.update(rooms => rooms.filter(r => r._id !== id));
      })
    );
  }
}