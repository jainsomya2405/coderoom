import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { MonacoEditorModule } from 'ngx-monaco-editor-v2';
import { Subject, debounceTime, takeUntil } from 'rxjs';

export interface EditorChange {
  code: string;
  language: string;
}

@Component({
  selector: 'app-code-editor',
  standalone: true,
  imports: [MonacoEditorModule],
  templateUrl: './code-editor.component.html',
  styleUrl: './code-editor.component.scss'
})
export class CodeEditorComponent implements OnInit, OnDestroy {
  @Input() language = 'javascript';
  @Input() initialCode = '';
  @Input() readOnly = false;
  @Output() codeChange = new EventEmitter<EditorChange>();

  code = '';
  editorOptions = {
    theme: 'vs-dark',
    language: this.language,
    fontSize: 14,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    readOnly: this.readOnly,
    wordWrap: 'on' as const
  };

  private codeSubject$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.code = this.initialCode;
    // Debounce — don't emit on every single keystroke
    this.codeSubject$.pipe(
      debounceTime(300),
      takeUntil(this.destroy$)
    ).subscribe(code => {
      this.codeChange.emit({ code, language: this.language });
    });
  }

  onCodeChange(code: string): void {
    this.codeSubject$.next(code);
  }

  ngOnDestroy(): void {
    this.destroy$.next();   // ← Always unsubscribe! Prevents memory leaks
    this.destroy$.complete();
  }
}