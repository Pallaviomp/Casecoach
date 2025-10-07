import OpenAI from "openai";

// Using Groq API (free) - OpenAI-compatible
const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

interface CaseContext {
  title: string;
  context: string;
  objectives: string[];
  keyQuestions: string[];
  conversationHistory: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
}

export async function generateHint(caseContext: CaseContext): Promise<string> {
  const systemPrompt = `You are an expert business consultant helping an MBA student solve a business case. 
The case is: "${caseContext.title}".

Context: ${caseContext.context}

Objectives: ${caseContext.objectives.join(', ')}

Key Questions: ${caseContext.keyQuestions.join(', ')}

Provide a brief, actionable hint to guide the student toward the right direction without giving away the complete answer. 
Focus on helping them think through the problem using frameworks like Porter's Five Forces, SWOT, or financial analysis as appropriate.`;

  const response = await openai.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      ...caseContext.conversationHistory.slice(-6).map(msg => ({ role: msg.role, content: msg.content })),
      { role: "user", content: "I need a hint to make progress on this case." }
    ],
    max_tokens: 300,
  });

  return response.choices[0].message.content || "Consider analyzing the key stakeholders and their motivations in this situation.";
}

export async function generateFeedback(caseContext: CaseContext, userMessage: string): Promise<string> {
  const systemPrompt = `You are an expert business consultant providing real-time feedback to an MBA student solving a business case.

Case: "${caseContext.title}"
Context: ${caseContext.context}
Objectives: ${caseContext.objectives.join(', ')}

Provide constructive feedback on the student's analysis. Acknowledge good insights and gently guide them if they're off track. 
Be encouraging but rigorous. Use business frameworks and terminology appropriate for MBA-level analysis.`;

  const response = await openai.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      ...caseContext.conversationHistory.slice(-6).map(msg => ({ role: msg.role, content: msg.content })),
      { role: "user", content: userMessage }
    ],
    max_tokens: 400,
  });

  return response.choices[0].message.content || "That's an interesting perspective. Consider how it aligns with the case objectives.";
}

export async function generatePerformanceAnalysis(caseContext: CaseContext): Promise<{
  score: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}> {
  const conversationSummary = caseContext.conversationHistory
    .filter(msg => msg.role === 'user')
    .map(msg => msg.content)
    .join('\n');

  const systemPrompt = `You are an expert business case evaluator. Analyze the student's performance on this case and provide a detailed assessment.

Case: "${caseContext.title}"
Context: ${caseContext.context}
Objectives: ${caseContext.objectives.join(', ')}

Student's Analysis:
${conversationSummary}

Provide a JSON response with the following structure:
{
  "score": <number 0-100>,
  "strengths": [<array of 3-4 specific strengths>],
  "weaknesses": [<array of 3-4 areas for improvement>],
  "recommendations": [<array of 3-4 specific case recommendations for future practice>]
}

Be specific and constructive in your feedback.`;

  const response = await openai.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: "Please evaluate my performance on this case." }
    ],
    response_format: { type: "json_object" },
    max_tokens: 1000,
  });

  const result = JSON.parse(response.choices[0].message.content || '{}');

  return {
    score: Math.max(0, Math.min(100, result.score || 70)),
    strengths: result.strengths || ["Showed analytical thinking", "Considered multiple perspectives", "Used structured approach"],
    weaknesses: result.weaknesses || ["Could dive deeper into financial analysis", "More quantitative support needed", "Framework application could be stronger"],
    recommendations: result.recommendations || ["Practice more finance cases", "Review Porter's Five Forces", "Study market sizing techniques"],
  };
}
