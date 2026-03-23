import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeedbackService, CodeFeedback } from '../../core/services/feedback.service';

@Component({
  selector: 'app-ai-feedback',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ai-feedback.component.html',
  styleUrl: './ai-feedback.component.scss'
})
export class AiFeedbackComponent {
  @Input() code = '';
  @Input() language = 'javascript';

  loading = signal(false);
  feedback = signal<CodeFeedback | null>(null);
  error = signal<string | null>(null);

  constructor(private fbSvc: FeedbackService) { }

  analyze(): void {
    if (!this.code.trim()) return;
    this.loading.set(true);
    this.error.set(null);
    this.feedback.set(null);

    this.fbSvc.getAIFeedback(this.code, this.language).subscribe({
      next: (res) => {
        this.feedback.set(res.data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to get AI feedback. Make sure GEMINI_API_KEY is set.');
        this.loading.set(false);
      }
    });
  }
}
