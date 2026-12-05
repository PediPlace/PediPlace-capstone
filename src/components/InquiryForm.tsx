import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { SITE_TEXT } from '../data/siteContent';
import { submitInquiry, trimInquiry, validateInquiry } from '../lib/inquiries';
import type { Inquiry, InquiryError, InquiryErrors, InquiryInterest } from '../lib/inquiries';
import type { Lang } from '../utils/translations';

interface InquiryFormProps {
  lang: Lang;
  onSuccess: () => void;
  onCancel: () => void;
}

const EMPTY_INQUIRY: Inquiry = { name: '', email: '', phone: '', organization: '', interest: '', message: '' };

const ERROR_TEXT: Record<InquiryError, Record<Lang, string>> = {
  required: SITE_TEXT.errorRequired,
  email: SITE_TEXT.errorEmail,
  phone: SITE_TEXT.errorPhone,
  tooLong: SITE_TEXT.errorTooLong,
};

const TEXT_FIELDS: {
  name: 'name' | 'email' | 'phone' | 'organization';
  label: Record<Lang, string>;
  type: string;
  autoComplete: string;
  required: boolean;
}[] = [
  { name: 'name', label: SITE_TEXT.formName, type: 'text', autoComplete: 'name', required: true },
  { name: 'email', label: SITE_TEXT.formEmail, type: 'email', autoComplete: 'email', required: true },
  { name: 'phone', label: SITE_TEXT.formPhone, type: 'tel', autoComplete: 'tel', required: false },
  { name: 'organization', label: SITE_TEXT.formOrganization, type: 'text', autoComplete: 'organization', required: false },
];

const INTERESTS: { id: InquiryInterest; label: Record<Lang, string> }[] = [
  { id: 'volunteer', label: SITE_TEXT.formInterestVolunteer },
  { id: 'in_kind', label: SITE_TEXT.formInterestInKind },
];

const LABEL_CLASS = 'block text-xs font-semibold text-gray-600 mb-1';
const INPUT_CLASS =
  'w-full text-sm bg-white border border-gray-200 text-gray-900 px-3 py-2 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100';

export default function InquiryForm({ lang, onSuccess, onCancel }: InquiryFormProps) {
  const [values, setValues] = useState<Inquiry>(EMPTY_INQUIRY);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const setField = (field: keyof Inquiry, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const inquiry = trimInquiry(values);
    const found = validateInquiry(inquiry);
    setErrors(found);
    setFailed(false);

    const firstInvalid = (Object.keys(EMPTY_INQUIRY) as (keyof Inquiry)[]).find((field) => found[field]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitInquiry(inquiry);
      if (result.success) {
        onSuccess();
        return;
      }
      setFailed(true);
    } catch {
      setFailed(true);
    }
    setSubmitting(false);
  };

  const fieldProps = (field: keyof Inquiry) => ({
    'aria-invalid': !!errors[field],
    'aria-describedby': errors[field] ? `inquiry-${field}-error` : undefined,
  });

  const renderError = (field: keyof Inquiry) => {
    const error = errors[field];
    return error ? (
      <p id={`inquiry-${field}-error`} role="alert" className="text-xs text-red-600 mt-1">{ERROR_TEXT[error][lang]}</p>
    ) : null;
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="inquiry-title"
      className="bg-gray-50 border border-gray-100 rounded-2xl p-4 space-y-3"
    >
      <h2 id="inquiry-title" className="text-sm font-bold text-gray-900">{SITE_TEXT.formTitle[lang]}</h2>
      <div className="text-xs text-blue-800 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 space-y-1">
        <p className="font-semibold">{SITE_TEXT.mustBeNew[lang]}</p>
        <p>{SITE_TEXT.privacyNote[lang]}</p>
      </div>
      <p className="text-xs text-gray-500">{SITE_TEXT.formRequiredNote[lang]}</p>

      {TEXT_FIELDS.map((field) => (
        <div key={field.name}>
          <label htmlFor={`inquiry-${field.name}`} className={LABEL_CLASS}>
            {field.label[lang]}{field.required && ' *'}
          </label>
          <input
            id={`inquiry-${field.name}`}
            name={field.name}
            type={field.type}
            autoComplete={field.autoComplete}
            required={field.required}
            value={values[field.name]}
            onChange={(e) => setField(field.name, e.target.value)}
            className={INPUT_CLASS}
            {...fieldProps(field.name)}
          />
          {renderError(field.name)}
        </div>
      ))}

      <fieldset {...fieldProps('interest')}>
        <legend className={LABEL_CLASS}>{SITE_TEXT.formInterest[lang]} *</legend>
        <div className="flex flex-wrap gap-4">
          {INTERESTS.map(({ id, label }) => (
            <label key={id} className="flex items-center gap-2 text-sm text-gray-800">
              <input
                type="radio"
                name="interest"
                value={id}
                checked={values.interest === id}
                onChange={() => setField('interest', id)}
                className="accent-blue-600"
              />
              {label[lang]}
            </label>
          ))}
        </div>
        {renderError('interest')}
      </fieldset>

      <div>
        <label htmlFor="inquiry-message" className={LABEL_CLASS}>{SITE_TEXT.formMessage[lang]} *</label>
        <textarea
          id="inquiry-message"
          name="message"
          rows={3}
          maxLength={500}
          required
          value={values.message}
          onChange={(e) => setField('message', e.target.value)}
          className={INPUT_CLASS}
          {...fieldProps('message')}
        />
        {renderError('message')}
      </div>

      {failed && <p role="alert" className="text-xs text-red-600">{SITE_TEXT.formFailed[lang]}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 text-sm font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-4 py-2.5 rounded-xl transition-colors"
        >
          {submitting ? SITE_TEXT.formSubmitting[lang] : SITE_TEXT.formSubmit[lang]}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="text-sm font-semibold text-gray-600 bg-white border border-gray-200 hover:bg-gray-100 px-4 py-2.5 rounded-xl transition-colors"
        >
          {SITE_TEXT.formCancel[lang]}
        </button>
      </div>
    </form>
  );
}
