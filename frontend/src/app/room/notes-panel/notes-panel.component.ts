import { Component, Input, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-notes-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './notes-panel.component.html',
  styleUrl: './notes-panel.component.scss'
})
export class NotesPanelComponent {
  @Input() roomId = '';

  form!: FormGroup;
  saving = signal(false);
  saved = signal(false);

  ratingFields = [
    { key: 'communication', label: 'Communication' },
    { key: 'problemSolving', label: 'Problem Solving' },
    { key: 'codeQuality', label: 'Code Quality' },
  ];

  constructor(private fb: FormBuilder, private http: HttpClient) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      text: [''],
      ratings: this.fb.group({
        communication: [3, [Validators.min(1), Validators.max(5)]],
        problemSolving: [3, [Validators.min(1), Validators.max(5)]],
        codeQuality: [3, [Validators.min(1), Validators.max(5)]],
      })
    });
  }

  setRating(key: string, value: number): void {
    this.form.get(`ratings.${key}`)!.setValue(value);
  }

  save(): void {
    if (!this.roomId) return;
    this.saving.set(true);
    this.http.put(`${environment.apiUrl}/rooms/${this.roomId}/notes`, this.form.value)
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.saved.set(true);
          setTimeout(() => this.saved.set(false), 2000);
        },
        error: () => this.saving.set(false)
      });
  }
}
