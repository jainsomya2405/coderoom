import { Routes } from '@angular/router';
import { CodeEditorComponent } from './code-editor/code-editor.component';

export const ROOM_ROUTES: Routes = [
    {
        path: '',
        component: CodeEditorComponent
    }
];