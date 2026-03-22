import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ExecutionResult {
  stdout:         string | null;
  stderr:         string | null;
  compile_output: string | null;
  exitCode:       number;
  time:           string;
  memory:         number;
  status:         string;
}

export const SUPPORTED_LANGUAGES = [
  { id: 'javascript', label: 'JavaScript'  },
  { id: 'typescript', label: 'TypeScript'  },
  { id: 'python',     label: 'Python 3'    },
  { id: 'java',        label: 'Java'         },
  { id: 'cpp',         label: 'C++'          },
  { id: 'csharp',      label: 'C#'           },
  { id: 'go',          label: 'Go'           },
  { id: 'rust',        label: 'Rust'         },
];

@Injectable({ providedIn: 'root' })
export class ExecutionService {
  constructor(private http: HttpClient) {}

  runCode(code: string, language: string, stdin = ''): Observable<{ success: boolean; data: ExecutionResult }> {
    return this.http.post<{ success: boolean; data: ExecutionResult }>(
      `${environment.apiUrl}/execute`,
      { code, language, stdin }
    );
  }
}