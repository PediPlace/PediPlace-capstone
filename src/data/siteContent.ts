import type { Lang } from '../utils/translations';

/*
 * All text shown by the public site bot (src/components/SiteBot.tsx).
 * Facts here (address, phone, hours, dates) come from PediPlace staff. Never add
 * hours, prices, eligibility, addresses or phone numbers that they did not provide.
 */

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
      en: 'Learn About PediPlace',
      es: 'Conozca PediPlace', // TODO: Angelica to review Spanish
    },
    body: {
      en: 'PediPlace is the only organization of its type, size and scope in North Texas not affiliated with a hospital system.\n\nIt provides a medical home for children, tending to be from low-income families, who otherwise would go without care or use the emergency room unnecessarily.\n\nIt has served all of North Texas for over 32 years. It is one of the very few North Texas clinics that accepts Foster Care Medicaid.\n\nVisit PediPlace.org: www.pediplace.org',
      es: 'PediPlace es la única organización de su tipo, tamaño y alcance en el norte de Texas que no está afiliada a un sistema hospitalario.\n\nOfrece un hogar médico para niños, por lo general de familias de bajos ingresos, que de otro modo no recibirían atención o usarían la sala de emergencias innecesariamente.\n\nHa servido a todo el norte de Texas por más de 32 años. Es una de las muy pocas clínicas del norte de Texas que aceptan Medicaid para niños en cuidado de crianza (Foster Care Medicaid).\n\nVisite PediPlace.org: www.pediplace.org', // TODO: Angelica to review Spanish
    },
  },
  {
    id: 'donate',
    label: {
      en: 'Donate',
      es: 'Donar', // TODO: Angelica to review Spanish
    },
    body: {
      // TODO: Kate to provide the direct donation page link
      en: 'To donate to PediPlace, please visit www.pediplace.org.',
      es: 'Para donar a PediPlace, visite www.pediplace.org.', // TODO: Angelica to review Spanish
    },
  },
  {
    id: 'volunteer',
    label: {
      en: 'Volunteer & In-Kind Support',
      es: 'Voluntariado y donaciones en especie', // TODO: Angelica to review Spanish
    },
    body: {
      en: 'Play for a Purpose is on April 11, 2027. Volunteer requests are due March 12 to shari.markey@pediplace.org or angelica.olvera@pediplace.org.\n\nEverything donated must be new.',
      es: 'Play for a Purpose es el 11 de abril de 2027. Las solicitudes de voluntariado deben enviarse a más tardar el 12 de marzo a shari.markey@pediplace.org o angelica.olvera@pediplace.org.\n\nTodo lo que se done debe ser nuevo.', // TODO: Angelica to review Spanish
    },
  },
  {
    id: 'contact',
    label: {
      en: 'Contact / Ask a Question',
      es: 'Contacto / Haga una pregunta', // TODO: Angelica to review Spanish
    },
    body: {
      en: 'You can contact PediPlace at shari.markey@pediplace.org. Visits are by appointment; please request one through that email.\n\n📍 Contact PediPlace\n502 S. Old Orchard Lane, #126, Lewisville, TX 75067\n972-436-7962\nMedical volunteers: Cassandra\nMon–Fri 8am–5pm (Tue until 8pm)',
      es: 'Puede comunicarse con PediPlace en shari.markey@pediplace.org. Las visitas son con cita previa; por favor, solicítela por ese correo electrónico.\n\n📍 Contacto de PediPlace\n502 S. Old Orchard Lane, #126, Lewisville, TX 75067\n972-436-7962\nVoluntarios médicos: Cassandra\nLun–Vie 8am–5pm (Mar hasta 8pm)', // TODO: Angelica to review Spanish
    },
  },
];

export const SITE_TEXT = {
  title: {
    en: 'PediPlace',
    es: 'PediPlace',
  },
  subtitle: {
    en: 'How can we help you today?', // TODO: replace with Kate's approved text
    es: '¿Cómo podemos ayudarle hoy?', // TODO: Angelica to review Spanish
  },
  chatSubtitle: {
    en: 'PediPlace Assistant', // TODO: replace with Kate's approved text
    es: 'Asistente de PediPlace', // TODO: Angelica to review Spanish
  },
  online: {
    en: 'Online', // TODO: replace with Kate's approved text
    es: 'En línea', // TODO: Angelica to review Spanish
  },
  startOver: {
    en: 'Start over', // TODO: replace with Kate's approved text
    es: 'Empezar de nuevo', // TODO: Angelica to review Spanish
  },
  welcome: {
    en: 'Welcome to PediPlace! Choose an option below or type a question.', // TODO: replace with Kate's approved text
    es: '¡Bienvenido a PediPlace! Elija una opción abajo o escriba una pregunta.', // TODO: Angelica to review Spanish
  },
  fallback: {
    en: "I'm sorry, I don't have enough information to answer that. Please contact PediPlace directly.",
    es: 'Lo siento, no tengo suficiente información para responder a eso. Por favor, comuníquese directamente con PediPlace.', // TODO: Angelica to review Spanish
  },
  medical: {
    en: "I can't answer medical questions. Please contact PediPlace or a doctor. If this is an emergency, call 911.", // TODO: replace with Kate's approved text
    es: 'No puedo responder preguntas médicas. Por favor, comuníquese con PediPlace o con un médico. Si es una emergencia, llame al 911.', // TODO: Angelica to review Spanish
  },
  privacyNote: {
    en: 'Please do not share personal or health information here.',
    es: 'Por favor, no comparta información personal o de salud aquí.', // TODO: Angelica to review Spanish
  },
  inputLabel: {
    en: 'Type your question', // TODO: replace with Kate's approved text
    es: 'Escriba su pregunta', // TODO: Angelica to review Spanish
  },
  send: {
    en: 'Send', // TODO: replace with Kate's approved text
    es: 'Enviar', // TODO: Angelica to review Spanish
  },
  mustBeNew: {
    en: 'Everything donated must be new.',
    es: 'Todo lo que se done debe ser nuevo.', // TODO: Angelica to review Spanish
  },
  formTitle: {
    en: 'Volunteer & in-kind interest form', // TODO: replace with Kate's approved text
    es: 'Formulario de interés en voluntariado y donaciones en especie', // TODO: Angelica to review Spanish
  },
  formRequiredNote: {
    en: 'Fields marked * are required.', // TODO: replace with Kate's approved text
    es: 'Los campos marcados con * son obligatorios.', // TODO: Angelica to review Spanish
  },
  formName: {
    en: 'Name', // TODO: replace with Kate's approved text
    es: 'Nombre', // TODO: Angelica to review Spanish
  },
  formEmail: {
    en: 'Email', // TODO: replace with Kate's approved text
    es: 'Correo electrónico', // TODO: Angelica to review Spanish
  },
  formPhone: {
    en: 'Phone', // TODO: replace with Kate's approved text
    es: 'Teléfono', // TODO: Angelica to review Spanish
  },
  formOrganization: {
    en: 'Organization or school', // TODO: replace with Kate's approved text
    es: 'Organización o escuela', // TODO: Angelica to review Spanish
  },
  formInterest: {
    en: 'Area of interest', // TODO: replace with Kate's approved text
    es: 'Área de interés', // TODO: Angelica to review Spanish
  },
  formInterestVolunteer: {
    en: 'Volunteer', // TODO: replace with Kate's approved text
    es: 'Voluntariado', // TODO: Angelica to review Spanish
  },
  formInterestInKind: {
    en: 'In-kind donation', // TODO: replace with Kate's approved text
    es: 'Donación en especie', // TODO: Angelica to review Spanish
  },
  formMessage: {
    en: 'Short message', // TODO: replace with Kate's approved text
    es: 'Mensaje breve', // TODO: Angelica to review Spanish
  },
  formSubmit: {
    en: 'Submit', // TODO: replace with Kate's approved text
    es: 'Enviar', // TODO: Angelica to review Spanish
  },
  formSubmitting: {
    en: 'Submitting...', // TODO: replace with Kate's approved text
    es: 'Enviando...', // TODO: Angelica to review Spanish
  },
  formCancel: {
    en: 'Back to menu', // TODO: replace with Kate's approved text
    es: 'Volver al menú', // TODO: Angelica to review Spanish
  },
  formThankYou: {
    en: 'Thank you for your interest in supporting PediPlace!', // TODO: replace with Kate's approved text
    es: '¡Gracias por su interés en apoyar a PediPlace!', // TODO: Angelica to review Spanish
  },
  formFailed: {
    en: 'Something went wrong. Please try again or contact PediPlace directly.', // TODO: replace with Kate's approved text
    es: 'Ocurrió un error. Inténtelo de nuevo o comuníquese directamente con PediPlace.', // TODO: Angelica to review Spanish
  },
  errorRequired: {
    en: 'This field is required.', // TODO: replace with Kate's approved text
    es: 'Este campo es obligatorio.', // TODO: Angelica to review Spanish
  },
  errorEmail: {
    en: 'Please enter a valid email address.', // TODO: replace with Kate's approved text
    es: 'Ingrese un correo electrónico válido.', // TODO: Angelica to review Spanish
  },
  errorPhone: {
    en: 'Please enter a valid phone number.', // TODO: replace with Kate's approved text
    es: 'Ingrese un número de teléfono válido.', // TODO: Angelica to review Spanish
  },
  errorTooLong: {
    en: 'This is too long.', // TODO: replace with Kate's approved text
    es: 'El texto es demasiado largo.', // TODO: Angelica to review Spanish
  },
} satisfies Record<string, Record<Lang, string>>;
