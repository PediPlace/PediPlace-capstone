import type { Lang } from '../utils/translations';

/*
 * All text shown by the public site bot (src/components/SiteBot.tsx).
 *
 * Source of truth: docs/approved-content.md (Kate's approved content handoff).
 * Markers on each line:
 *   // Approved §x.x       = Kate's exact wording from that section
 *   // TODO: Kate to confirm = assembled from her approved facts, or interface text
 *   // TODO: Angelica to review Spanish
 * Never add hours, prices, eligibility, addresses or phone numbers that are not
 * in docs/approved-content.md.
 */

// Kate asked for Angelica to review the Spanish. Ranjani turned the toggle on (Dec 2026)
// ahead of that review; lines marked "TODO: Angelica to review Spanish" are still unreviewed.
export const SPANISH_ENABLED = true;

export type SiteMenuId = 'learn' | 'donate' | 'volunteer' | 'contact';

export interface SiteMenuItem {
  id: SiteMenuId;
  label: Record<Lang, string>;
  body: Record<Lang, string>;
}

export const SITE_MENU: SiteMenuItem[] = [
  {
    id: 'learn',
    label: {
      en: 'Learn About PediPlace', // Approved §2
      es: 'Conozca PediPlace', // TODO: Angelica to review Spanish
    },
    body: {
      // Approved §2.1 (overview and official website)
      en: 'PediPlace is a nonprofit pediatric healthcare organization that has served children and families across North Texas for more than 32 years. PediPlace provides a medical home for children, including children from low-income families who might otherwise go without care or unnecessarily rely on emergency rooms. PediPlace is the only organization of its type, size, and scope in North Texas that is not affiliated with a hospital system, and it is one of the few clinics in North Texas that accepts Foster Care Medicaid.\n\nOfficial website: https://www.pediplace.org/',
      es: 'PediPlace es una organización pediátrica de salud sin fines de lucro que ha servido a niños y familias en todo el norte de Texas por más de 32 años. PediPlace ofrece un hogar médico para niños, incluidos niños de familias de bajos ingresos que de otro modo podrían quedarse sin atención o depender innecesariamente de las salas de emergencia. PediPlace es la única organización de su tipo, tamaño y alcance en el norte de Texas que no está afiliada a un sistema hospitalario, y es una de las pocas clínicas del norte de Texas que acepta Medicaid para niños en cuidado de crianza (Foster Care Medicaid).\n\nSitio web oficial: https://www.pediplace.org/', // TODO: Angelica to review Spanish
    },
  },
  {
    id: 'donate',
    label: {
      en: 'Donate', // Approved §2
      es: 'Donar', // TODO: Angelica to review Spanish
    },
    body: {
      // Approved §2.2 (display copy and confirmed donation link)
      en: "Your support helps PediPlace make quality pediatric healthcare accessible to children and families across North Texas. To make a donation, please use PediPlace's secure donation page:\nhttps://www.pediplace.org/get-involved",
      es: 'Su apoyo ayuda a PediPlace a hacer que la atención médica pediátrica de calidad sea accesible para niños y familias en todo el norte de Texas. Para hacer una donación, use la página de donaciones segura de PediPlace:\nhttps://www.pediplace.org/get-involved', // TODO: Angelica to review Spanish
    },
  },
  {
    id: 'volunteer',
    label: {
      en: 'Volunteer & In-Kind Support', // Approved §2
      es: 'Voluntariado y donaciones en especie', // TODO: Angelica to review Spanish
    },
    body: {
      // TODO: Kate to confirm wording (assembled from approved facts in §2.3)
      // Play for a Purpose is date-specific: update or remove after March 12 / April 11, 2027.
      en: 'Our current volunteer needs are mainly in-kind donations and help with our Spring fundraiser. PediPlace does not currently have regular volunteer opportunities inside the clinic.\n\nPlay for a Purpose is on April 11, 2027. Interested volunteers must submit requests by March 12, 2027, to Shari Markey (Shari.Markey@pediplace.org) or Angelica Olvera (Angelica.Olvera@pediplace.org).\n\nNP, MA, and PA students seeking clinical hours may contact Cassandra Singleton, Director of Clinical Operations, at Cassandra.singleton@pediplace.org.\n\nAll items donated to PediPlace must be new.',
      es: 'Nuestras necesidades actuales de voluntariado son principalmente donaciones en especie y ayuda con nuestra recaudación de fondos de primavera. PediPlace no tiene actualmente oportunidades regulares de voluntariado dentro de la clínica.\n\nPlay for a Purpose es el 11 de abril de 2027. Los voluntarios interesados deben enviar sus solicitudes a más tardar el 12 de marzo de 2027 a Shari Markey (Shari.Markey@pediplace.org) o Angelica Olvera (Angelica.Olvera@pediplace.org).\n\nLos estudiantes de NP, MA y PA que buscan horas clínicas pueden comunicarse con Cassandra Singleton, Directora de Operaciones Clínicas, en Cassandra.singleton@pediplace.org.\n\nTodos los artículos donados a PediPlace deben ser nuevos.', // TODO: Angelica to review Spanish
    },
  },
  {
    id: 'contact',
    label: {
      en: 'Contact / Ask a Question', // Approved §2
      es: 'Contacto / Haga una pregunta', // TODO: Angelica to review Spanish
    },
    body: {
      // Approved facts §2.4. TODO: Kate to confirm the address and hours: §2.4 says
      // "confirmed as correct" but the source note in §7 says "marked for confirmation".
      en: 'Phone: 469-322-3660\nEmail: shari.markey@pediplace.org\n\nVisits are by appointment. Please email Shari to request a visit.\n\n📍 Park Lane Village, 502 S. Old Orchard Lane, #126, Lewisville, TX 75067\n\nHours: Monday–Friday, 8:00 a.m.–5:00 p.m.; open until 8:00 p.m. on Tuesdays; closed for lunch 12:30–1:30 p.m.\n\nYou can also type a general question below.',
      es: 'Teléfono: 469-322-3660\nCorreo electrónico: shari.markey@pediplace.org\n\nLas visitas son con cita previa. Por favor, envíe un correo electrónico a Shari para solicitar una visita.\n\n📍 Park Lane Village, 502 S. Old Orchard Lane, #126, Lewisville, TX 75067\n\nHorario: lunes a viernes, 8:00 a.m.–5:00 p.m.; abierto hasta las 8:00 p.m. los martes; cerrado para el almuerzo de 12:30 a 1:30 p.m.\n\nTambién puede escribir una pregunta general abajo.', // TODO: Angelica to review Spanish
    },
  },
];

export const SITE_TEXT = {
  title: {
    en: 'PediPlace',
    es: 'PediPlace',
  },
  subtitle: {
    en: 'How can we help you today?', // TODO: Kate to confirm
    es: '¿Cómo podemos ayudarle hoy?', // TODO: Angelica to review Spanish
  },
  chatSubtitle: {
    en: 'PediPlace Assistant', // TODO: Kate to confirm
    es: 'Asistente de PediPlace', // TODO: Angelica to review Spanish
  },
  online: {
    en: 'Online', // TODO: Kate to confirm
    es: 'En línea', // TODO: Angelica to review Spanish
  },
  startOver: {
    en: 'Start over', // TODO: Kate to confirm
    es: 'Empezar de nuevo', // TODO: Angelica to review Spanish
  },
  welcome: {
    en: 'Welcome to PediPlace! Choose an option below or type a question.', // TODO: Kate to confirm
    es: '¡Bienvenido a PediPlace! Elija una opción abajo o escriba una pregunta.', // TODO: Angelica to review Spanish
  },
  fallback: {
    en: "I'm sorry, I don't have enough approved information to answer that accurately. Please contact PediPlace directly so a member of the team can help you.", // Approved §2.4
    es: 'Lo siento, no tengo suficiente información aprobada para responder a eso con precisión. Por favor, comuníquese directamente con PediPlace para que un miembro del equipo pueda ayudarle.', // TODO: Angelica to review Spanish
  },
  medical: {
    en: "I'm not able to provide medical advice or answer questions about a specific child's health. Please contact PediPlace directly by phone at 469-322-3660 so the appropriate team member can assist you. If this is a medical emergency, call 911.", // Approved §2.4
    es: 'No puedo dar consejos médicos ni responder preguntas sobre la salud de un niño en particular. Por favor, comuníquese directamente con PediPlace por teléfono al 469-322-3660 para que el miembro del equipo adecuado pueda ayudarle. Si se trata de una emergencia médica, llame al 911.', // TODO: Angelica to review Spanish
  },
  privacyNote: {
    en: 'Please do not share health information here.', // TODO: Kate to confirm
    es: 'Por favor, no comparta información de salud aquí.', // TODO: Angelica to review Spanish
  },
  inputLabel: {
    en: 'Type your question', // TODO: Kate to confirm
    es: 'Escriba su pregunta', // TODO: Angelica to review Spanish
  },
  send: {
    en: 'Send', // TODO: Kate to confirm
    es: 'Enviar', // TODO: Angelica to review Spanish
  },
  formNotice: {
    en: 'Please note: All items donated to PediPlace must be new. Submitting this form expresses your interest; PediPlace staff will follow up with you about next steps.', // Approved §2.3
    es: 'Tenga en cuenta: todos los artículos donados a PediPlace deben ser nuevos. Al enviar este formulario, usted expresa su interés; el personal de PediPlace se comunicará con usted sobre los próximos pasos.', // TODO: Angelica to review Spanish
  },
  formTitle: {
    en: 'Volunteer & in-kind interest form', // TODO: Kate to confirm
    es: 'Formulario de interés en voluntariado y donaciones en especie', // TODO: Angelica to review Spanish
  },
  formRequiredNote: {
    en: 'Fields marked * are required.', // TODO: Kate to confirm
    es: 'Los campos marcados con * son obligatorios.', // TODO: Angelica to review Spanish
  },
  formOptional: {
    en: '(optional)', // TODO: Kate to confirm
    es: '(opcional)', // TODO: Angelica to review Spanish
  },
  // Field names below: Approved §2.3 form fields
  formName: {
    en: 'Full name',
    es: 'Nombre completo', // TODO: Angelica to review Spanish
  },
  formEmail: {
    en: 'Email address',
    es: 'Correo electrónico', // TODO: Angelica to review Spanish
  },
  formPhone: {
    en: 'Phone number',
    es: 'Número de teléfono', // TODO: Angelica to review Spanish
  },
  formOrganization: {
    en: 'Organization / school',
    es: 'Organización / escuela', // TODO: Angelica to review Spanish
  },
  formInterestType: {
    en: 'Interest type',
    es: 'Tipo de interés', // TODO: Angelica to review Spanish
  },
  formInterestVolunteering: {
    en: 'Volunteering',
    es: 'Voluntariado', // TODO: Angelica to review Spanish
  },
  formInterestInKind: {
    en: 'In-kind donation',
    es: 'Donación en especie', // TODO: Angelica to review Spanish
  },
  formInterestPlayForAPurpose: {
    en: 'Play for a Purpose',
    es: 'Play for a Purpose', // TODO: Angelica to review Spanish
  },
  formInterestClinical: {
    en: 'Clinical volunteering',
    es: 'Voluntariado clínico', // TODO: Angelica to review Spanish
  },
  formInterestOther: {
    en: 'Other',
    es: 'Otro', // TODO: Angelica to review Spanish
  },
  formDescription: {
    en: 'Area of interest / general description of intended support',
    es: 'Área de interés / descripción general del apoyo que desea ofrecer', // TODO: Angelica to review Spanish
  },
  formAdditional: {
    en: 'Additional information',
    es: 'Información adicional', // TODO: Angelica to review Spanish
  },
  formSubmit: {
    en: 'Submit', // TODO: Kate to confirm
    es: 'Enviar', // TODO: Angelica to review Spanish
  },
  formSubmitting: {
    en: 'Submitting...', // TODO: Kate to confirm
    es: 'Enviando...', // TODO: Angelica to review Spanish
  },
  formCancel: {
    en: 'Back to menu', // TODO: Kate to confirm
    es: 'Volver al menú', // TODO: Angelica to review Spanish
  },
  // Approved §2.3: confirm the interest was received; no response time promised.
  formThankYou: {
    en: 'Thank you! Your interest has been received. PediPlace staff will follow up with you about next steps.', // TODO: Kate to confirm
    es: '¡Gracias! Hemos recibido su interés. El personal de PediPlace se comunicará con usted sobre los próximos pasos.', // TODO: Angelica to review Spanish
  },
  formFailed: {
    en: 'Something went wrong. Please try again or contact PediPlace directly.', // TODO: Kate to confirm
    es: 'Ocurrió un error. Inténtelo de nuevo o comuníquese directamente con PediPlace.', // TODO: Angelica to review Spanish
  },
  errorRequired: {
    en: 'This field is required.', // TODO: Kate to confirm
    es: 'Este campo es obligatorio.', // TODO: Angelica to review Spanish
  },
  errorEmail: {
    en: 'Please enter a valid email address.', // TODO: Kate to confirm
    es: 'Ingrese un correo electrónico válido.', // TODO: Angelica to review Spanish
  },
  errorPhone: {
    en: 'Please enter a valid phone number.', // TODO: Kate to confirm
    es: 'Ingrese un número de teléfono válido.', // TODO: Angelica to review Spanish
  },
  errorTooLong: {
    en: 'This is too long.', // TODO: Kate to confirm
    es: 'El texto es demasiado largo.', // TODO: Angelica to review Spanish
  },
} satisfies Record<string, Record<Lang, string>>;

/*
 * Play for a Purpose (Approved §2.3): date-specific, so it is a banner that hides itself
 * after the event day, not a permanent menu option. Update or remove it for the next event.
 */
export const UPCOMING_EVENT = {
  lastDay: '2027-04-11', // hidden from the day after
  badge: {
    en: 'Upcoming event', // TODO: Kate to confirm
    es: 'Próximo evento', // TODO: Angelica to review Spanish
  },
  name: {
    en: 'Play for a Purpose',
    es: 'Play for a Purpose',
  },
  date: {
    en: 'April 11, 2027', // Approved §2.3
    es: '11 de abril de 2027', // TODO: Angelica to review Spanish
  },
  deadline: {
    en: 'Volunteer requests due March 12, 2027', // Approved §2.3 (deadline)
    es: 'Solicitudes de voluntarios hasta el 12 de marzo de 2027', // TODO: Angelica to review Spanish
  },
  details: {
    en: 'Play for a Purpose is on April 11, 2027. Interested volunteers must submit requests by March 12, 2027, to Shari Markey (Shari.Markey@pediplace.org) or Angelica Olvera (Angelica.Olvera@pediplace.org).', // Approved §2.3
    es: 'Play for a Purpose es el 11 de abril de 2027. Los voluntarios interesados deben enviar sus solicitudes a más tardar el 12 de marzo de 2027 a Shari Markey (Shari.Markey@pediplace.org) o Angelica Olvera (Angelica.Olvera@pediplace.org).', // TODO: Angelica to review Spanish
  },
  interested: {
    en: "I'm interested", // TODO: Kate to confirm
    es: 'Me interesa', // TODO: Angelica to review Spanish
  },
  dismiss: {
    en: 'Hide event', // TODO: Kate to confirm
    es: 'Ocultar evento', // TODO: Angelica to review Spanish
  },
} satisfies { lastDay: string } & Record<string, Record<Lang, string> | string>;

/* True until the end of the event day (visitor's local time) */
export function isEventUpcoming(today = new Date()): boolean {
  return today < new Date(`${UPCOMING_EVENT.lastDay}T23:59:59`);
}

/*
 * Example questions shown under the welcome message. Each one is answered from the
 * approved text above (see src/utils/siteQuestions.ts); never add one that isn't.
 * The first EXAMPLES_SHOWN appear at once; the rest behind "More questions".
 */
export const EXAMPLE_QUESTIONS: Record<Lang, string>[] = [
  { en: 'What is PediPlace?', es: '¿Qué es PediPlace?' },
  { en: 'How can I donate?', es: '¿Cómo puedo donar?' },
  { en: 'How can I volunteer?', es: '¿Cómo puedo ser voluntario?' },
  { en: 'When is Play for a Purpose?', es: '¿Cuándo es Play for a Purpose?' },
  { en: 'What are your hours?', es: '¿Cuál es su horario?' },
  { en: 'Where are you located?', es: '¿Dónde están ubicados?' },
  { en: 'Can I donate items?', es: '¿Puedo donar artículos?' },
  { en: 'What is your phone number?', es: '¿Cuál es su número de teléfono?' },
  { en: 'Do I need an appointment to visit?', es: '¿Necesito una cita para visitar?' },
  { en: 'Can students get clinical hours?', es: '¿Los estudiantes pueden obtener horas clínicas?' },
  { en: 'How do I contact PediPlace?', es: '¿Cómo me comunico con PediPlace?' },
  { en: 'Do you have a website?', es: '¿Tienen un sitio web?' },
];
export const EXAMPLES_SHOWN = 6;

export const MORE_QUESTIONS: Record<Lang, string> = {
  en: 'More questions', // TODO: Kate to confirm
  es: 'Más preguntas', // TODO: Angelica to review Spanish
};

export const FEWER_QUESTIONS: Record<Lang, string> = {
  en: 'Show fewer', // TODO: Kate to confirm
  es: 'Mostrar menos', // TODO: Angelica to review Spanish
};

export const TRY_ASKING: Record<Lang, string> = {
  en: 'Try asking:', // TODO: Kate to confirm
  es: 'Pruebe a preguntar:', // TODO: Angelica to review Spanish
};
