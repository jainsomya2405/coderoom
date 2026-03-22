import { Component, Input } from '@angular/core';

interface Participant { id: string; name: string; }

@Component({
  selector: 'app-participants',
  standalone: true,
  imports: [],
  templateUrl: './participants.component.html',
  styleUrl: './participants.component.scss'
})
export class ParticipantsComponent {
  @Input() participants: Participant[] = [];
}
