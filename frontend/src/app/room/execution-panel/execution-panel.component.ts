
import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExecutionService, ExecutionResult, SUPPORTED_LANGUAGES } from '../../core/services/execution.service';

@Component({
  selector: 'app-execution-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './execution-panel.component.html',
  styleUrl: './execution-panel.component.scss'
})
export class ExecutionPanelComponent {
  @Input() code = '';

  languages = SUPPORTED_LANGUAGES;
  selectedLanguage = 'javascript';
  stdin = '';
  loading = signal(false);
  result = signal<ExecutionResult | null>(null);
  error = signal<string | null>(null);

  constructor(private execSvc: ExecutionService) { }

  runCode(): void {
    if (!this.code.trim()) return;
    this.loading.set(true);
    this.result.set(null);
    this.error.set(null);

    this.execSvc.runCode(this.code, this.selectedLanguage, this.stdin).subscribe({
      next: (res: { data: any; }) => {
        this.result.set(res.data);
        this.loading.set(false);
      },
      error: (err: { error: { message: any; }; }) => {
        this.error.set(err?.error?.message || 'Execution failed. Check your API key.');
        this.loading.set(false);
      }
    });
  }
}
