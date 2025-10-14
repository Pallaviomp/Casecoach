import OpenAI from "openai";
import { z } from "zod";
import { 
  CASE_INTERVIEW_FRAMEWORK, 
  HINT_GUIDELINES, 
  FEEDBACK_GUIDELINES, 
  EVALUATION_GUIDELINES 
} from "./case-interview-framework";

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
  frameworks?: string[];
  conversationHistory: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
}

export async function generateHint(caseContext: CaseContext): Promise<string> {
  const frameworksSection = caseContext.frameworks && caseContext.frameworks.length > 0
    ? `**Recommended Frameworks**: ${caseContext.frameworks.join(', ')}`
    : '';

  const systemPrompt = `${CASE_INTERVIEW_FRAMEWORK}

## Current Case Details

**Case**: "${caseContext.title}"
**Context**: ${caseContext.context}
**Objectives**: ${caseContext.objectives.join(', ')}
**Key Questions**: ${caseContext.keyQuestions.join(', ')}
${frameworksSection}

${HINT_GUIDELINES}

${frameworksSection ? 'When providing hints, consider referencing the recommended frameworks listed above if they would help structure the candidate\'s thinking.\n' : ''}
Provide a hint that guides the candidate's thinking while preserving the learning opportunity.`;

  const response = await openai.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      ...caseContext.conversationHistory.slice(-6).map(msg => ({ role: msg.role, content: msg.content })),
      { role: "user", content: "I need a hint to make progress on this case." }
    ],
    max_tokens: 400,
  });

  return response.choices[0].message.content || "Consider analyzing the key stakeholders and their motivations in this situation.";
}

export async function generateFeedback(caseContext: CaseContext, userMessage: string): Promise<string> {
  const frameworksSection = caseContext.frameworks && caseContext.frameworks.length > 0
    ? `**Recommended Frameworks**: ${caseContext.frameworks.join(', ')}`
    : '';

  const systemPrompt = `${CASE_INTERVIEW_FRAMEWORK}

## Current Case Details

**Case**: "${caseContext.title}"
**Context**: ${caseContext.context}
**Objectives**: ${caseContext.objectives.join(', ')}
${frameworksSection}

${FEEDBACK_GUIDELINES}

${frameworksSection ? 'When providing feedback, consider whether the candidate is effectively using the recommended frameworks or if they could benefit from applying them.\n' : ''}
Provide real-time feedback on the candidate's analysis using the framework guidelines above.`;

  const response = await openai.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      ...caseContext.conversationHistory.slice(-6).map(msg => ({ role: msg.role, content: msg.content })),
      { role: "user", content: userMessage }
    ],
    max_tokens: 150,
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

  const frameworksSection = caseContext.frameworks && caseContext.frameworks.length > 0
    ? `**Recommended Frameworks**: ${caseContext.frameworks.join(', ')}`
    : '';

  const systemPrompt = `${CASE_INTERVIEW_FRAMEWORK}

## Current Case Details

**Case**: "${caseContext.title}"
**Context**: ${caseContext.context}
**Objectives**: ${caseContext.objectives.join(', ')}
${frameworksSection}

## Candidate's Complete Analysis

${conversationSummary}

${EVALUATION_GUIDELINES}

## Evaluation Task

Assess the candidate's performance using the Core Competency Assessment Matrix (6 areas with specific weights).

Calculate the final score (0-100) based on:
1. Problem Structuring & Framework Application (20%)
2. Quantitative Analysis (20%)
3. Qualitative Analysis & Business Judgment (20%)
4. Recommendation Quality (15%)
5. Communication & Synthesis (15%)
6. Process Management (10%)

Also consider phase-specific performance: Clarification (15%), Structure (20%), Analysis (40%), Recommendation (25%)

Provide a JSON response with this EXACT structure:
{
  "score": <number 0-100>,
  "strengths": [
    "**[Competency Area]** (Score: X/5): What worked well with specific example. Quote what they said if possible.",
    "**[Another Competency]** (Score: X/5): Another strength with specific reference to their analysis.",
    "**[Third Competency]** (Score: X/5): Third strength with concrete example."
  ],
  "weaknesses": [
    "**[Competency Area]**: What they said/did → What they could have said/done better. Practice needed: [specific suggestion]",
    "**[Another Area]**: Another improvement area with alternative approach. Practice needed: [specific suggestion]"
  ],
  "recommendations": [
    "**Practice Area**: Specific case types or skills to develop (e.g., 'Practice profitability cases focusing on cost breakdown and COGS analysis')",
    "**Development Focus**: Another actionable recommendation with concrete next steps",
    "**Skill Building**: Third recommendation targeting a specific capability gap"
  ]
}

## Scoring Examples:
- Problem Structuring 4.5/5 → contributes 18/20 points (4.5 * 4 = 18)
- Quantitative Analysis 4.0/5 → contributes 16/20 points
- Business Judgment 4.0/5 → contributes 16/20 points
- Recommendations 4.2/5 → contributes 12.6/15 points
- Communication 4.0/5 → contributes 12/15 points
- Process Management 3.8/5 → contributes 7.6/10 points
Total: ~82/100 (Strong Candidate)

## Feedback Style (Match the MediTech Example):
STRENGTHS should say: "**Problem Structuring** (4.5/5): Excellent MECE framework with detailed issue tree. Clear visualization of profitability drivers."

WEAKNESSES should say: "**Quantitative Analysis**: Said 'That's significant' regarding margin difference but didn't calculate impact → Could have said 'That's significant - a 20% margin difference means approximately $8M profit impact.' Practice needed: Develop back-of-envelope calculations."

RECOMMENDATIONS should say: "**Practice profitability cases** focusing on cost breakdown and quantitative impact analysis to strengthen numerical agility"

CRITICAL EVALUATION RULES - BE BRUTALLY HONEST:

**ABSOLUTE SCORING RULES (NO EXCEPTIONS):**
1. Count user messages: 1-2 messages = MAX 20%, 3 messages = MAX 30%, 4-5 messages = MAX 45%
2. No MECE framework named (profitability tree, 4Ps, etc.) = Problem Structuring = 0.5/5
3. No math/calculations shown = Quantitative Analysis = 0.5/5
4. No specific recommendations with numbers = Recommendations = 1.0/5
5. Generic/vague statements = Business Judgment = 1.0/5

**BE HARSH - This is consulting interview standard:**
- "Weak" = score 1.0-2.0/5
- "Below expectations" = score 2.0-3.0/5
- "Meets minimum bar" = score 3.0-3.5/5
- Only give 4.0+ if GENUINELY impressive

**BRUTAL FEEDBACK FORMAT:**
- NEVER soften criticism with "good attempt" or "solid start"
- Say "Failed to..." not "Could improve..."
- Say "Missed entirely..." not "Opportunity to..."
- Quote EXACT words then destroy them: "Said '[quote]' which shows lack of structure/rigor/depth"

**WEAKNESSES must be HARSH:**
- "**Problem Structuring (0.5/5)**: Said '[quote]' - This is unstructured rambling, not case analysis. Failed to apply any framework. → Should have used profitability tree (Revenue - Costs). Practice: Learn basic frameworks before attempting cases."
- "**Quantitative (0.5/5)**: Said '[quote]' with zero calculations. Consultants must quantify. → Should have: 'Revenue decline = $50M * 20% = $10M impact.' Practice: Do mental math daily."

**STRENGTHS - Only if genuinely deserved:**
- Don't fabricate strengths if they did poorly
- If score <40%, strengths section should be: "**Minimal**: Participated in exercise (1.0/5)"

**ZERO TOLERANCE:**
- 2-word answers = 15-20% score, describe as "insufficient for evaluation"
- No structure = 0.5-1.0/5 Problem Structuring
- No numbers = 0.5/5 Quantitative
- Generic advice = 1.0/5 Recommendations
- NEVER praise weakness as "good foundation" - call it what it is`;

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
    score: Math.max(0, Math.min(100, result.score || 20)),
    strengths: result.strengths || ["**Participation (1.0/5)**: Attempted the case exercise"],
    weaknesses: result.weaknesses || ["**Problem Structuring (1.0/5)**: No structured framework or analysis provided. Practice needed: Learn MECE frameworks", "**Quantitative Analysis (1.0/5)**: No calculations or data analysis performed. Practice needed: Practice numerical reasoning"],
    recommendations: result.recommendations || ["**Start with basics**: Study fundamental case frameworks (profitability, market entry, M&A)", "**Practice structure**: Work on breaking down problems using issue trees", "**Engage fully**: Provide detailed analysis rather than minimal responses"],
  };
}

interface CompletedSessionFeedback {
  caseTitle: string;
  department: string;
  score: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

// Schema for validating AI-generated summary
const personalizedSummarySchema = z.object({
  overallInsight: z.string(),
  keyStrengths: z.array(z.string()),
  focusAreas: z.array(z.string()),
  nextSteps: z.string(),
});

export async function generatePersonalizedSummary(
  completedSessions: CompletedSessionFeedback[]
): Promise<{
  overallInsight: string;
  keyStrengths: string[];
  focusAreas: string[];
  nextSteps: string;
}> {
  // Fallback for users with no completed cases
  if (completedSessions.length === 0) {
    return {
      overallInsight: "Start solving cases to get personalized feedback on your consulting skills!",
      keyStrengths: [],
      focusAreas: [],
      nextSteps: "Browse the case library and start with an Easy difficulty case to build your foundation."
    };
  }

  const averageScore = Math.round(
    completedSessions.reduce((sum, s) => sum + s.score, 0) / completedSessions.length
  );

  const allStrengths = completedSessions.flatMap(s => s.strengths).join('\n');
  const allWeaknesses = completedSessions.flatMap(s => s.weaknesses).join('\n');
  const allRecommendations = completedSessions.flatMap(s => s.recommendations).join('\n');

  const departmentCounts = completedSessions.reduce((acc, s) => {
    acc[s.department] = (acc[s.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const systemPrompt = `You are a concise MBA advisor analyzing case performance.

**Student Data**:
- Cases: ${completedSessions.length}
- Avg Score: ${averageScore}/100
- Departments: ${Object.entries(departmentCounts).map(([d, c]) => `${d}(${c})`).join(', ')}

**Strengths**: ${allStrengths.slice(0, 200)}
**Weaknesses**: ${allWeaknesses.slice(0, 200)}
**Recommendations**: ${allRecommendations.slice(0, 200)}

Generate SHORT, motivating feedback in JSON format. Keep everything BRIEF:

{
  "overallInsight": "One sentence on their progress (max 15 words)",
  "keyStrengths": [],
  "focusAreas": [],
  "nextSteps": "One specific action to take next (max 12 words)"
}

Examples:
- Good insight: "Strong analytical skills emerging - keep practicing structured frameworks"
- Good next step: "Try a harder Marketing case to challenge yourself"
- Bad (too long): "You have shown excellent progress in your analytical capabilities and are demonstrating strong potential..."

Be motivating but CONCISE. No fluff.`;

  try {
    const response = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: "Please generate my personalized feedback summary." }
      ],
      response_format: { type: "json_object" },
      max_tokens: 600,
    });

    const rawResult = JSON.parse(response.choices[0].message.content || '{}');
    
    // Validate and sanitize the AI response
    const validatedResult = personalizedSummarySchema.parse({
      overallInsight: rawResult.overallInsight || `You've completed ${completedSessions.length} cases with an average score of ${averageScore}%. Keep practicing to improve!`,
      keyStrengths: Array.isArray(rawResult.keyStrengths) ? rawResult.keyStrengths : [],
      focusAreas: Array.isArray(rawResult.focusAreas) ? rawResult.focusAreas : [],
      nextSteps: rawResult.nextSteps || "Practice another case to build on your progress."
    });

    return validatedResult;
  } catch (error) {
    // Fallback summary if AI generation fails
    console.error("Error generating personalized summary:", error);
    return {
      overallInsight: `You've completed ${completedSessions.length} cases with an average score of ${averageScore}%. Great progress!`,
      keyStrengths: ["Consistent case practice and engagement"],
      focusAreas: ["Continue refining your analytical skills"],
      nextSteps: "Keep practicing to strengthen your consulting interview skills."
    };
  }
}
