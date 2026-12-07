import { supabase } from '../lib/supabase';

// All AI calls go through the Netlify Function in netlify/functions/ai.ts,
// which holds the Azure key and sets the system prompt. No keys in the browser.
// Staff-only: the function checks the Supabase sign-in sent with each request.
const AI_FUNCTION_URL = '/api/ai';

function formatAIError(status: number): string {
  if (status === 429) {
    return 'The AI service is busy. Please wait a moment and try again.';
  }
  if (status === 401) {
    return 'Please sign in as staff to use the AI assistant.';
  }
  if (status === 500) {
    return 'The AI service is not configured yet. Please contact the site administrator.';
  }
  return `The AI request failed with status ${status}.`;
}

export interface MediaAttachment {
  id: string;
  name: string;
  base64: string;
  mimeType: string;
  size: number;
}

export interface DiseaseCondition {
  name: string;
  probability: number;
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
  description: string;
  matchingSymptoms: string[];
  recommendations: string[];
}

export interface SymptomAnalysisResult {
  conditions: DiseaseCondition[];
  urgency: 'self-care' | 'see-doctor' | 'urgent-care' | 'emergency';
  urgencyNote: string;
  generalAdvice: string;
  disclaimer: string;
}

export interface ConversationMessage {
  role: 'user' | 'model';
  text: string;
  attachments?: MediaAttachment[];
}

interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
}

async function callAI(messages: AIMessage[]): Promise<string> {
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (!session) throw new Error(formatAIError(401));

  let res: Response;
  try {
    res = await fetch(AI_FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ messages }),
    });
  } catch {
    throw new Error('Unable to reach the AI service. Check your network connection and try again.');
  }

  if (!res.ok) {
    throw new Error(formatAIError(res.status));
  }

  const data = await res.json();
  return typeof data.text === 'string' ? data.text : '';
}

/* Images and documents are no longer sent to the AI service */
function assertNoAttachments(attachments: MediaAttachment[]): void {
  if (attachments.length > 0) {
    throw new Error('Attachments are not supported.');
  }
}

export async function analyzeSymptoms(
  symptoms: string,
  additionalContext: string,
  attachments: MediaAttachment[] = []
): Promise<SymptomAnalysisResult> {
  const prompt = `You are a medical AI assistant. Analyze the following symptoms and provide a detailed health assessment.

Patient symptoms: ${symptoms}
${additionalContext ? `Additional context (age, gender, duration, history): ${additionalContext}` : ''}
${attachments.length > 0 ? `The patient has also provided ${attachments.length} medical image(s)/document(s) for analysis.` : ''}

Respond with ONLY a valid JSON object — no markdown fences, no explanation, just the JSON:
{
  "conditions": [
    {
      "name": "Condition Name",
      "probability": 82,
      "severity": "moderate",
      "description": "Clear description of this condition and why the symptoms match",
      "matchingSymptoms": ["symptom1", "symptom2", "symptom3"],
      "recommendations": ["Specific action 1", "Specific action 2", "Specific action 3"]
    }
  ],
  "urgency": "see-doctor",
  "urgencyNote": "You should schedule a doctor visit within 1-2 days.",
  "generalAdvice": "Rest, stay hydrated, and monitor your symptoms.",
  "disclaimer": "This assessment is for informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment."
}

Requirements:
- List 3-5 most probable conditions, ordered by probability (highest first)
- severity: one of "mild", "moderate", "severe", "critical"
- urgency: one of "self-care", "see-doctor", "urgent-care", "emergency"
- probability: integer 0-100
- matchingSymptoms: list the specific input symptoms that match this condition
- recommendations: 3-5 specific, actionable items
- Be clinically accurate
- Return ONLY valid JSON, nothing else`;

  assertNoAttachments(attachments);
  const raw = await callAI([{ role: 'user', content: prompt }]);
  const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();

  try {
    return JSON.parse(cleaned) as SymptomAnalysisResult;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]) as SymptomAnalysisResult;
    throw new Error('Could not parse AI response. Please try again.');
  }
}

// medicalContext is ignored: the server sets the system prompt (no medical advice).
export async function sendChatMessage(
  userMessage: string,
  history: ConversationMessage[],
  _medicalContext: string,
  attachments: MediaAttachment[] = []
): Promise<string> {
  assertNoAttachments(attachments);
  for (const msg of history) assertNoAttachments(msg.attachments ?? []);

  const messages: AIMessage[] = history.map((msg) => ({
    role: msg.role === 'model' ? 'assistant' : 'user',
    content: msg.text,
  }));
  messages.push({ role: 'user', content: userMessage });

  return callAI(messages);
}

// Backward compatibility
export async function generateGeminiResponse(prompt: string, context: string = ''): Promise<string> {
  const text = context ? `Context: ${context}\n\n${prompt}` : prompt;
  return callAI([{ role: 'user', content: text }]);
}

/* One-off request to the staff assistant (used for email drafts) */
export async function askAssistant(prompt: string): Promise<string> {
  return callAI([{ role: 'user', content: prompt }]);
}
