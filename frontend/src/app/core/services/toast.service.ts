import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info' | 'warn';

export interface Toast {
    id: number;
    message: string;
    type: ToastType;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
    toasts = signal<Toast[]>([]);
    private counter = 0;

    show(message: string, type: ToastType = 'info', duration = 3500): void {
        const id = ++this.counter;
        this.toasts.update(t => [...t, { id, message, type }]);
        setTimeout(() => this.remove(id), duration);
    }

    success(message: string) { this.show(message, 'success'); }
    error(message: string) { this.show(message, 'error', 5000); }
    info(message: string) { this.show(message, 'info'); }
    warn(message: string) { this.show(message, 'warn'); }

    remove(id: number): void {
        this.toasts.update(t => t.filter(x => x.id !== id));
    }
}