import { Injectable, OnDestroy } from '@angular/core';
import io from 'socket.io-client';
import { Observable, fromEvent } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class SocketService implements OnDestroy {
  private socket: ReturnType<typeof io>;

  constructor(private auth: AuthService) {
    this.socket = io(environment.socketUrl, {
      auth: { token: this.auth.getToken() },
      transports: ['websocket']  // Skip polling — go straight to WS
    });
  }

  joinRoom(roomCode: string, userId: string, userName: string): void {
    this.socket.emit('join-room', { roomCode, userId, userName });
  }

  sendCodeChange(roomCode: string, code: string, language: string): void {
    this.socket.emit('code-change', { roomCode, code, language });
  }

  leaveRoom(roomCode: string, userId: string): void {
    this.socket.emit('leave-room', { roomCode, userId });
  }

  // RxJS Observable wrappers for incoming events
  onRoomState(): Observable<{ code: string; language: string }> {
    return fromEvent<{ code: string; language: string }>(this.socket, 'room-state');
  }

  onCodeUpdate(): Observable<{ code: string; language: string }> {
    return fromEvent<{ code: string; language: string }>(this.socket, 'code-update');
  }

  onUserJoined(): Observable<{ userId: string; userName: string }> {
    return fromEvent(this.socket, 'user-joined');
  }

  onError(): Observable<{ message: string }> {
    return fromEvent(this.socket, 'error');
  }

  ngOnDestroy(): void {
    this.socket.disconnect();
  }
}