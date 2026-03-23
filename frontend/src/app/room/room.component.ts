import { Component, Input, OnInit, OnDestroy, inject, signal, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { SocketService } from '../core/services/socket.service';
import { CodeEditorComponent } from './code-editor/code-editor.component';
import { ExecutionPanelComponent } from './execution-panel/execution-panel.component';

@Component({
  selector: 'app-room',
  standalone: true,
  imports: [CodeEditorComponent, ExecutionPanelComponent],
  templateUrl: './room.component.html',
  styleUrl: './room.component.scss'
})
export class RoomComponent {
  @Input() id!: string;   // Route param via withComponentInputBinding
  @ViewChild('editor') editorRef!: CodeEditorComponent;

  private socket = inject(SocketService);
  private destroy$ = new Subject<void>();
  private codeChange$ = new Subject<string>();

  language = signal<any>('javascript');
  participants = signal<{ id: string; name: string }[]>([]);
  currentCode = '';

  ngOnInit(): void {
    this.socket.joinRoom(this.id, 'Interviewer');

    // Debounce code changes — emit to server max every 300ms
    // Without this: every keystroke = 1 WebSocket message
    this.codeChange$.pipe(
      debounceTime(300),
      takeUntil(this.destroy$)
    ).subscribe(code => {
      this.socket.sendCodeChange(this.id, code);
    });

    // Listen for remote code updates
    this.socket.onCodeUpdate().pipe(takeUntil(this.destroy$))
      .subscribe(({ code }) => {
        this.editorRef.setCodeFromRemote(code);
      });

    this.socket.onParticipantJoined().pipe(takeUntil(this.destroy$))
      .subscribe(p => this.participants.update(list => [...list, p]));

    this.socket.onParticipantLeft().pipe(takeUntil(this.destroy$))
      .subscribe(id => this.participants.update(list => list.filter(p => p.id !== id)));
  }

  onLocalCodeChange(code: string): void {
    this.currentCode = code;
    this.codeChange$.next(code);
  }

  onCursorMove(pos: { line: number; column: number }): void {
    this.socket.sendCursorMove(this.id, pos.line, pos.column);
  }

  ngOnDestroy(): void {
    this.socket.leaveRoom(this.id);
    this.destroy$.next();
    this.destroy$.complete();
  }
}
