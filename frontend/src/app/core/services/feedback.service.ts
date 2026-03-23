import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CodeFeedback {
    overallScore: number;
    timeComplexity: string;
    spaceComplexity: string;
    strengths: string[];
    improvements: string[];
    edgeCasesMissed: string[];
    suggestedSolution: string;
    summary: string;
}

@Injectable({ providedIn: 'root' })
export class FeedbackService {
    constructor(private http: HttpClient) { }

    getAIFeedback(code: string, language: string): Observable<{ success: boolean; data: CodeFeedback }> {
        return this.http.post<{ success: boolean; data: CodeFeedback }>(
            `${environment.apiUrl}/feedback`,
            { code, language }
        );
    }
}