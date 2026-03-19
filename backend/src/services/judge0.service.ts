import axios from 'axios';

// Judge0 language IDs
const LANGUAGE_IDS: Record<string, number> = {
    javascript: 63,
    typescript: 74,
    python: 71,
    java: 62,
    cpp: 54,
    c: 50,
    csharp: 51,
    go: 60,
    rust: 73,
    ruby: 72,
};

export interface ExecutionResult {
    stdout: string | null;
    stderr: string | null;
    compile_output: string | null;
    exitCode: number;
    time: string;
    memory: number;
    status: string;
}

function getJudge0Url(): string {
    return (process.env.JUDGE0_URL || 'http://localhost:2358').replace(/\/$/, '');
}

export async function executeCode(
    code: string,
    language: string,
    stdin = ''
): Promise<ExecutionResult> {

    const BASE = getJudge0Url();
    const languageId = LANGUAGE_IDS[language.toLowerCase()] ?? 63;

    // Step 1: Submit submission
    const { data: submission } = await axios.post(
        `${BASE}/submissions?base64_encoded=false&wait=false`,
        {
            source_code: code,
            language_id: languageId,
            stdin,
            cpu_time_limit: 5,
            memory_limit: 128000,
        }
    );

    const token: string = submission.token;

    // Step 2: Poll for result (status.id > 2 means done)
    let result: any;
    let attempts = 0;
    const maxAttempts = 20;

    do {
        await new Promise(r => setTimeout(r, 800));
        const { data } = await axios.get(
            `${BASE}/submissions/${token}?base64_encoded=false`
        );
        result = data;
        attempts++;
    } while (result?.status?.id <= 2 && attempts < maxAttempts);

    return {
        stdout: result?.stdout ?? null,
        stderr: result?.stderr ?? null,
        compile_output: result?.compile_output ?? null,
        exitCode: result?.exit_code ?? 0,
        time: result?.time ?? '0',
        memory: result?.memory ?? 0,
        status: result?.status?.description ?? 'Unknown',
    };
}