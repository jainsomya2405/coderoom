import { GoogleGenerativeAI } from '@google/generative-ai';

export interface CodeFeedback {
    overallScore: number;      // 1–10
    timeComplexity: string;      // "O(n)", "O(n²)", etc
    spaceComplexity: string;
    strengths: string[];    // list of good things
    improvements: string[];    // list of improvements
    edgeCasesMissed: string[];    // edge cases not handled
    suggestedSolution: string;      // cleaner version of the code
    summary: string;      // one paragraph summary
}

export async function generateCodeFeedback(
    code: string,
    language: string
): Promise<CodeFeedback> {

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('GEMINI_API_KEY not configured');

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
You are a senior software engineer conducting a technical interview.
Analyze the following ${language} code written by a candidate.

Return ONLY a valid JSON object — no markdown, no backticks, no extra text.
The JSON must match this exact structure:

{
  "overallScore": (number from 1 to 10),
  "timeComplexity": "(Big-O notation string)",
  "spaceComplexity": "(Big-O notation string)",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "edgeCasesMissed": ["edge case 1"],
  "suggestedSolution": "(improved code as a single escaped string)",
  "summary": "(one paragraph evaluation of the candidate)"
}

Code to analyze:
\`\`\`${language}
${code}
\`\`\`
`;

    const result = await model.generateContent(prompt);
    const raw = result.response.text().trim();

    // Strip markdown code fences if Gemini adds them despite instructions
    const cleaned = raw
        .replace(/^```(?:json)?\s*/, '')
        .replace(/\s*```$/, '')
        .trim();

    return JSON.parse(cleaned) as CodeFeedback;
}