/*
 * Simple keyword check for medical questions (no AI). It looks for English and
 * Spanish terms whichever language is selected. A missed question still gets
 * the "contact PediPlace directly" fallback, so the bot never answers it.
 */

/* Matches any word that starts with one of these (accents removed) */
const MEDICAL_STEMS = [
  // English
  'symptom', 'fever', 'cough', 'asthma', 'adhd', 'allerg', 'infect', 'vomit', 'nause',
  'diarrhea', 'sick', 'illness', 'disease', 'diagnos', 'prescri', 'medicin', 'medicat',
  'dosage', 'overdos', 'antibiotic', 'tylenol', 'ibuprofen', 'vaccin', 'immuniz', 'treatment',
  'injur', 'hurt', 'bleed', 'blood', 'breath', 'chok', 'seizure', 'poison', 'swollen', 'swell',
  'headache', 'stomach', 'earache', 'toothache', 'throat', 'unconscious', 'contagious',
  'surger', 'therap', 'anxi', 'depress', 'suicid', 'pregnan', 'emergenc', 'doctor', 'pediatrician',
  'temperature', 'diabet', 'autis', 'broke', 'fractur', 'lump', 'bruis', 'itch', 'chickenpox', 'cancer',
  // Spanish
  'sintoma', 'fiebre', 'calentura', 'enferm', 'dolor', 'duel', 'medicament', 'vacun', 'alerg',
  'diarrea', 'asma', 'gripe', 'gripa', 'resfri', 'sangr', 'herid', 'respir', 'sarpull', 'infec',
  'receta', 'dosis', 'antibiot', 'tratamiento', 'convuls', 'ansied', 'depres', 'envenen',
  'embaraz', 'hincha', 'quemad', 'garganta', 'estomago', 'oido', 'lesion', 'mareo', 'maread',
  'terap', 'tosiendo', 'pediatra', 'comezon', 'picazon', 'roncha', 'varicela', 'fractura', 'rompi',
];

/* Short words that must match exactly, so "pain" does not match "paint" */
const MEDICAL_WORDS = [
  'pain', 'pains', 'painful', 'ache', 'aches', 'ill', 'flu', 'cold', 'dose', 'doses', 'shot', 'shots',
  'burn', 'burned', 'rash', 'rashes', 'pox', 'die', 'dying', 'morir', 'tos', 'tose', 'medico', 'medicos',
];

const MEDICAL_PATTERN = new RegExp(
  `\\b(?:(?:${MEDICAL_STEMS.join('|')})\\w*|(?:${MEDICAL_WORDS.join('|')})\\b)`,
);

/* Someone describing their own child, e.g. "my baby is turning blue" / "mi hijo no come" */
const CHILD_PATTERN = new RegExp(
  '\\b(?:my|our) (?:child|children|kids?|son|daughter|baby|toddler|infant|newborn)\\b.* (?:is|are|was|has|have|had|feels|keeps|cant|can\'t|cannot|wont|won\'t)\\b' +
    '|\\b(?:is|are|has|does|should) (?:my|our) (?:child|children|kids?|son|daughter|baby|toddler|infant|newborn)\\b' +
    '|\\bmi (?:hijo|hija|bebe|nino|nina)\\b.* (?:es|esta|tiene|no|se|le)\\b',
);

export function isMedicalQuestion(text: string): boolean {
  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u2019/g, "'")
    .toLowerCase();
  return MEDICAL_PATTERN.test(normalized) || CHILD_PATTERN.test(normalized);
}
