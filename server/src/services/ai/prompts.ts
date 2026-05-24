export const interviewQuestionsPrompt = (params: {
  jobRole: string;
  difficulty: string;
  count: number;
  resumeSnippet?: string;
}) => `
You are an expert technical interviewer. Generate exactly ${params.count} realistic interview questions.

Job role: ${params.jobRole}
Difficulty: ${params.difficulty}
${params.resumeSnippet ? `Candidate resume context:\n${params.resumeSnippet.slice(0, 2000)}` : ""}

Return ONLY valid JSON (no markdown):
{
  "questions": [
    { "question": "string", "category": "technical|behavioral|coding|system-design", "tips": "brief hint for candidate" }
  ]
}
`.trim();

export const evaluateAnswerPrompt = (params: {
  jobRole: string;
  difficulty: string;
  question: string;
  answer: string;
}) => `
You are a senior interviewer evaluating a mock interview answer.

Role: ${params.jobRole}
Difficulty: ${params.difficulty}
Question: ${params.question}
Candidate answer: ${params.answer}

Score 1-10 on: technical accuracy, clarity, depth, relevance.
Return ONLY valid JSON:
{
  "score": number,
  "feedback": "2-3 sentences of constructive feedback",
  "strengths": ["string"],
  "improvements": ["string"]
}
`.trim();

export const resumeAnalysisPrompt = (resumeText: string, targetRole?: string) => `
Analyze this resume for ATS optimization and interview preparation.
${targetRole ? `Target role: ${targetRole}` : ""}

Resume:
${resumeText.slice(0, 12000)}

Return ONLY valid JSON:
{
  "atsScore": number,
  "extractedSkills": ["string"],
  "missingSkills": ["string"],
  "suggestions": ["string"],
  "interviewTopics": ["string"],
  "summary": "2 sentence overview"
}
`.trim();
