import type { SiteMenuId } from '../data/siteContent';

/*
 * Matches a typed question to one of the approved answers (no AI), so the site bot
 * can reply with Kate's text instead of "I don't have enough approved information".
 * English and Spanish keywords; accents are ignored.
 *
 * Returns null when no approved answer fits: the bot then shows the approved fallback
 * and never guesses. Medical questions are checked before this (medicalQuestion.ts).
 */
export type SiteTopic = SiteMenuId | 'event' | 'greeting';

/* Eligibility, insurance and price questions always go to staff (CLAUDE.md rule 5) */
const ASK_STAFF = /\b(?:insur|medicaid|medicare|chip\b|cost|price|fee|pay\b|paying|charge|eligib|qualif|cover|seguro|costo|precio|pagar|cobr|elegib|calific|cubr)/;

/* First match wins, so the more specific topics come first */
const TOPICS: [SiteTopic, RegExp][] = [
  ['event', /play for a purpose|\bevents?\b|\bevento|fundraiser|recaudacion/],
  [
    'volunteer',
    /\bvolunt|in[- ]?kind|en especie|\bitems?\b|articulo|supplies|toys?\b|juguete|clinical hours|horas clinicas|student|estudiante/,
  ],
  ['donate', /\bdonat|\bdonar\b|\bdonacion|\bdonor|\bgive\b|giving|contribut|sponsor|patrocin/],
  [
    'contact',
    /contact|phone|\bcall\b|e-?mail|address|located|location|\bwhere\b|\bhours?\b|\bopen\b|visit|appointment|reach you|telefono|llamar|correo|direccion|\bdonde\b|horario|abiert|\bcita\b|visita|ubicad|comunic/,
  ],
  [
    'learn',
    /pedi ?place|\babout\b|who are|what is|what do you|mission|tell me|nonprofit|non-profit|website|web ?site|sitio web|pagina web|que es|quienes|acerca|sobre ustedes|mision/,
  ],
  ['greeting', /^(?:hi|hello|hey|hola|buenos dias|buenas tardes|buenas noches|good (?:morning|afternoon|evening))\b/],
];

export function matchSiteTopic(text: string, eventUpcoming: boolean): SiteTopic | null {
  const q = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/’/g, "'")
    .toLowerCase()
    .trim();
  if (ASK_STAFF.test(q)) return null;
  for (const [topic, pattern] of TOPICS) {
    if (!pattern.test(q)) continue;
    if (topic === 'event' && !eventUpcoming) return null;
    return topic;
  }
  return null;
}
