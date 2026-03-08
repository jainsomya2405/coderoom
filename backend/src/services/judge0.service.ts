import axios from "axios";

// Judge0 language IDs
const LANGUAGE_IDS: Record<string, number> = {
    javascript: 63,
    typescript: 74,
    python: 71,
    java: 62,
    cpp: 54,
    csharp: 51,
    go: 60,
    rust: 73,
};

const JUDGE0_URL = "http://localhost:2358";

export interface ExecutionResult {
    stdout: string | null;
    stderr: string | null;
    exitCode: number;
    time: string;
    memory: number;
    status: string;
}

export async function executeCode(
    code: string,
    language: string
): Promise<ExecutionResult> {

    const languageId = LANGUAGE_IDS[language] ?? 63;

    // Step 1: Submit code
    const submission = await axios.post(`${JUDGE0_URL}/submissions`, {
        source_code: code,
        language_id: languageId,
        stdin: ""
    });

    const token = submission.data.token;

    // Step 2: Wait for execution
    let result;
    let attempts = 0;

    do {
        await new Promise(r => setTimeout(r, 1000));

        const response = await axios.get(
            `${JUDGE0_URL}/submissions/${token}?base64_encoded=false`
        );

        result = response.data;
        attempts++;

    } while (result.status.id <= 2 && attempts < 10);

    return {
        stdout: result.stdout,
        stderr: result.stderr || result.compile_output,
        exitCode: result.exit_code || 0,
        time: result.time || "0",
        memory: result.memory || 0,
        status: result.status.description
    };
}