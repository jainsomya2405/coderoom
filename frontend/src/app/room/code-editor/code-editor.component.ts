import {
  Component, ElementRef, ViewChild, Input, Output,
  EventEmitter, OnDestroy, afterNextRender, inject, NgZone
} from '@angular/core';
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api';
import { SupportedLanguage } from '../../core/types/index';

@Component({
  selector: 'app-code-editor',
  standalone: true,
  templateUrl: './code-editor.component.html',
  styleUrl: './code-editor.component.scss'
})
export class CodeEditorComponent implements OnDestroy {
  @ViewChild('editorContainer', { static: true })
  editorContainer!: ElementRef<HTMLDivElement>;

  @Output() codeChange = new EventEmitter<string>();
  @Output() cursorMove = new EventEmitter<{ line: number; column: number }>();

  private editor?: monaco.editor.IStandaloneCodeEditor;
  private ngZone = inject(NgZone);
  private suppressUpdate = false;

  constructor() {
    // afterNextRender — Angular 17 lifecycle hook
    // Runs once, after the first render, in browser only
    afterNextRender(() => this.initEditor());
  }

  @Input() set language(lang: SupportedLanguage) {
    if (this.editor) {
      const model = this.editor.getModel();
      if (model) monaco.editor.setModelLanguage(model, lang);
    }
  }

  // Called by parent when remote code update arrives
  setCodeFromRemote(code: string): void {
    if (!this.editor) return;
    // Suppress our own change event to avoid echo
    this.suppressUpdate = true;
    this.editor.setValue(code);
    this.suppressUpdate = false;
  }

  private initEditor(): void {
    // Tell Monaco where to load its workers from
    (window as any).MonacoEnvironment = {
      getWorkerUrl: (_: any, label: string) => {
        if (label === 'typescript' || label === 'javascript')
          return '/assets/monaco/vs/language/typescript/ts.worker.js';
        return '/assets/monaco/vs/editor/editor.worker.js';
      },
    };

    // Run Monaco OUTSIDE Angular's change detection zone
    // Monaco fires events constantly — running in zone would trigger
    // change detection on every keystroke → massive performance hit
    this.ngZone.runOutsideAngular(() => {
      this.editor = monaco.editor.create(this.editorContainer.nativeElement, {
        language: 'javascript',
        theme: 'vs-dark',
        fontSize: 14,
        minimap: { enabled: false },
        automaticLayout: true,
        scrollBeyondLastLine: false,
        padding: { top: 16 },
      });

      this.editor.onDidChangeModelContent(() => {
        if (this.suppressUpdate) return;
        const code = this.editor!.getValue();
        // Run back inside zone so Angular detects the emission
        this.ngZone.run(() => this.codeChange.emit(code));
      });

      this.editor.onDidChangeCursorPosition(e => {
        this.ngZone.run(() => this.cursorMove.emit({
          line: e.position.lineNumber,
          column: e.position.column,
        }));
      });
    });
  }

  ngOnDestroy(): void {
    this.editor?.dispose(); // Free memory — Monaco leaks if not disposed
  }
}