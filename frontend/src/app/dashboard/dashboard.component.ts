import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RoomService } from '../core/services/room.service';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  readonly roomSvc = inject(RoomService);
  readonly auth = inject(AuthService);
  private router = inject(Router);

  newTitle = '';
  newLanguage = 'javascript';
  creating = signal(false);

  ngOnInit() { this.roomSvc.loadRooms(); }

  createRoom() {
    if (!this.newTitle.trim()) return;
    this.creating.set(true);
    this.roomSvc.createRoom({ title: this.newTitle, language: this.newLanguage as any })
      .subscribe({
        next: (res) => {
          this.newTitle = '';
          this.creating.set(false);
          this.router.navigate(['/room', res.data!._id]);
        },
        error: () => this.creating.set(false)
      });
  }

  deleteRoom(id: string) {
    if (!confirm('Delete this room?')) return;
    this.roomSvc.deleteRoom(id).subscribe();
  }

  openRoom(id: string) {
    this.router.navigate(['/room', id]);
  }
}
