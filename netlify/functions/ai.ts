/*
 * The only place that talks to Azure OpenAI. Staff-only: the caller must be signed in
 * with Supabase and have a row in `profiles`. Netlify environment variables (never VITE_,
 * never in src/):
 *   AZURE_OPENAI_API_KEY       the resource key
 *   AZURE_OPENAI_ENDPOINT      full chat-completions URL, including ?api-version=
 *   SUPABASE_SERVICE_ROLE_KEY  to check the caller's sign-in and staff profile
 *   VITE_SUPABASE_URL          project URL (public; also readable here)
 *
 * The browser sends only user/assistant text. The system prompt is set here, so a
 * caller can't replace it.
 */
import { createClient } from '@supabase/supabase-js';

/* Internal Assistant prompt, word for word from docs/approved-content.md section 2.5 */
const SYSTEM_PROMPT = `You are PediPlace's staff-only assistant. Help authorized staff review inquiries submitted through the External Assistant, track follow-up status, and prepare editable email drafts. Use only information available to the authorized staff user. Keep internal notes and donor/funder information private. Do not include patient information in responses or email drafts. Never send an email automatically: prepare a draft for staff to edit, review, and explicitly approve before sending.`;

const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 8000;
const MAX_TOTAL_CHARS = 16000;
const MAX_OUTPUT_TOKENS = 1000;

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

/* Only text messages from the user or assistant, within size limits */
function parseMessages(body: unknown): ChatMessage[] | null {
  if (!body || typeof body !== 'object') return null;
  const messages = (body as { messages?: unknown }).messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) return null;

  let total = 0;
  const parsed: ChatMessage[] = [];
  for (const msg of messages) {
    if (!msg || typeof msg !== 'object') return null;
    const { role, content } = msg as { role?: unknown; content?: unknown };
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof content !== 'string' || !content.trim() || content.length > MAX_MESSAGE_CHARS) return null;
    total += content.length;
    parsed.push({ role, content });
  }
  if (total > MAX_TOTAL_CHARS || parsed[parsed.length - 1].role !== 'user') return null;
  return parsed;
}

/* Browsers always send Origin on a POST: reject calls from other websites */
function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

/* True when the bearer token belongs to a signed-in user who has a staff profile */
async function isStaff(req: Request, supabaseUrl: string, serviceKey: string): Promise<boolean> {
  const token = req.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) return false;
  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) return false;
  const { data: profile } = await db.from('profiles').select('id').eq('id', data.user.id).maybeSingle();
  return !!profile;
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
  if (!isSameOrigin(req)) return json(403, { error: 'forbidden' });

  const apiKey = process.env.AZURE_OPENAI_API_KEY?.trim();
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT?.trim();
  const supabaseUrl = (process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL)?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!apiKey || !endpoint || !supabaseUrl || !serviceKey) {
    console.error('ai: Azure or Supabase environment variables are not set');
    return json(500, { error: 'not_configured' });
  }

  try {
    if (!(await isStaff(req, supabaseUrl, serviceKey))) return json(401, { error: 'sign_in_required' });
  } catch {
    return json(502, { error: 'auth_check_failed' });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'bad_request' });
  }
  const messages = parseMessages(body);
  if (!messages) return json(400, { error: 'bad_request' });

  let azure: Response;
  try {
    azure = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'api-key': apiKey },
      body: JSON.stringify({
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.4,
        max_tokens: MAX_OUTPUT_TOKENS,
      }),
    });
  } catch {
    return json(502, { error: 'upstream_unreachable' });
  }

  if (!azure.ok) {
    // Log the status only; Azure's error body can echo request details.
    console.error(`ai: Azure OpenAI returned ${azure.status}`);
    return json(azure.status === 429 ? 429 : 502, { error: azure.status === 429 ? 'rate_limited' : 'upstream_error' });
  }

  const data = (await azure.json().catch(() => null)) as { choices?: { message?: { content?: unknown } }[] } | null;
  const text = data?.choices?.[0]?.message?.content;
  return json(200, { text: typeof text === 'string' ? text : '' });
};

export const config = { path: '/api/ai' };
