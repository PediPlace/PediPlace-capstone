import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { PartyPopper, Repeat, Send, X } from 'lucide-react';
import {
  EXAMPLE_QUESTIONS,
  EXAMPLES_SHOWN,
  FEWER_QUESTIONS,
  MORE_QUESTIONS,
  SITE_MENU,
  SITE_TEXT,
  SPANISH_ENABLED,
  TRY_ASKING,
  UPCOMING_EVENT,
  isEventUpcoming,
} from '../data/siteContent';
import type { SiteMenuItem } from '../data/siteContent';
import InquiryForm from './InquiryForm';
import type { InquiryInterestType } from '../lib/inquiries';
import { isMedicalQuestion } from '../utils/medicalQuestion';
import { matchSiteTopic } from '../utils/siteQuestions';
import type { Lang } from '../utils/translations';

/* Bot messages keep both languages so the toggle re-translates the whole chat */
type SiteBotMsg =
  | { role: 'bot'; text: Record<Lang, string> }
  | { role: 'user'; text: string | Record<Lang, string> };

const LANGS: { id: Lang; short: string; label: string }[] = [
  { id: 'en', short: 'EN', label: 'English' },
  { id: 'es', short: 'ESP', label: 'Español' },
];

const WELCOME: SiteBotMsg[] = [{ role: 'bot', text: SITE_TEXT.welcome }];

/* Confetti pieces that pop out of the event icon once (skipped with reduced motion) */
const CONFETTI: { color: string; dx: string; dy: string }[] = [
  { color: 'bg-pedi-orange-400', dx: '-22px', dy: '-18px' },
  { color: 'bg-blue-500', dx: '20px', dy: '-20px' },
  { color: 'bg-pedi-400', dx: '24px', dy: '6px' },
  { color: 'bg-pink-400', dx: '-24px', dy: '8px' },
  { color: 'bg-amber-300', dx: '4px', dy: '-26px' },
  { color: 'bg-indigo-400', dx: '-6px', dy: '24px' },
];

/* Emails, website addresses and US phone numbers in our own content become links */
const LINK_PATTERN = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+|(?:https?:\/\/|www\.)[\w-]+(?:\.[\w-]+)+(?:\/[\w\-./?=&#%]*)?|\b\d{3}-\d{3}-\d{4}\b)/;

function linkHref(part: string): string {
  if (part.includes('@')) return `mailto:${part}`;
  if (/^\d{3}-\d{3}-\d{4}$/.test(part)) return `tel:+1${part.replace(/-/g, '')}`;
  return part.startsWith('http') ? part : `https://${part}`;
}

function withLinks(text: string) {
  return text.split(LINK_PATTERN).map((part, i) => {
    if (i % 2 === 0) return part;
    const href = linkHref(part);
    const external = href.startsWith('http');
    return (
      <a
        key={i}
        href={href}
        className="text-blue-600 underline"
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {part}
      </a>
    );
  });
}

export default function SiteBot() {
  const [lang, setLang] = useState<Lang>('en');
  const [input, setInput] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [formInterest, setFormInterest] = useState<InquiryInterestType | undefined>();
  const [eventUpcoming] = useState(() => isEventUpcoming());
  const [eventHidden, setEventHidden] = useState(false);
  const [allExamples, setAllExamples] = useState(false);
  // Chat is kept in memory only: nothing is stored or sent anywhere.
  const [messages, setMessages] = useState<SiteBotMsg[]>(WELCOME);
  const lastMsgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (messages.length > 1) lastMsgRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const openForm = (interest?: InquiryInterestType) => {
    setFormInterest(interest);
    setFormOpen(true);
  };

  const handleMenu = (item: SiteMenuItem) => {
    setMessages((prev) => [...prev, { role: 'user', text: item.label }, { role: 'bot', text: item.body }]);
    if (item.id === 'volunteer') openForm();
  };

  const handleEventInterest = () => {
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: UPCOMING_EVENT.interested },
      { role: 'bot', text: UPCOMING_EVENT.details },
    ]);
    openForm('play_for_a_purpose');
  };

  /* Typed or example questions: answered only from approved text, otherwise the fallback */
  const ask = (question: string | Record<Lang, string>) => {
    const text = typeof question === 'string' ? question : question[lang];
    const medical = isMedicalQuestion(text);
    const topic = medical ? null : matchSiteTopic(text, eventUpcoming);
    const menuItem = SITE_MENU.find((item) => item.id === topic);
    const reply = medical
      ? SITE_TEXT.medical
      : topic === 'event'
        ? UPCOMING_EVENT.details
        : topic === 'greeting'
          ? SITE_TEXT.welcome
          : (menuItem?.body ?? SITE_TEXT.fallback);
    setMessages((prev) => [...prev, { role: 'user', text: question }, { role: 'bot', text: reply }]);
    if (topic === 'volunteer') openForm();
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    setMessages((prev) => [...prev, { role: 'bot', text: SITE_TEXT.formThankYou }]);
  };

  const handleStartOver = () => {
    setFormOpen(false);
    setInput('');
    setMessages(WELCOME);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const question = input.trim();
    if (!question) return;
    ask(question);
    setInput('');
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Top bar (same look as the donor bot page; no staff login here) */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-4 sm:px-6 py-3.5 flex items-center justify-between max-w-6xl mx-auto w-full">
          <div className="flex items-center gap-3 min-w-0">
            <img src="/pediplace-logo.png" alt="PediPlace" className="h-10 w-auto" />
            <span className="hidden sm:inline text-sm font-semibold text-gray-500 truncate">{SITE_TEXT.subtitle[lang]}</span>
          </div>
          {/* English / Español toggle (SPANISH_ENABLED in siteContent.ts) */}
          {SPANISH_ENABLED && (
            <div className="flex items-center bg-gray-100 rounded-xl p-0.5 border border-gray-200 flex-shrink-0">
              {LANGS.map(({ id, short, label }) => (
                <button
                  key={id}
                  type="button"
                  lang={id}
                  aria-label={label}
                  aria-pressed={lang === id}
                  onClick={() => setLang(id)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    lang === id ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {short}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 min-h-0 w-full max-w-3xl mx-auto sm:px-6 sm:py-6 flex">
        <div className="flex-1 flex flex-col sm:max-h-[680px] bg-white sm:rounded-2xl sm:border border-gray-200 shadow-sm overflow-hidden">
          {/* Chat header */}
          <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center overflow-hidden shadow-sm flex-shrink-0">
                <img src="/pediplace-logo.png" alt="" className="w-full h-full object-contain p-0.5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-bold">{SITE_TEXT.title[lang]}</h1>
                <p className="text-[11px] text-blue-100 truncate">{SITE_TEXT.chatSubtitle[lang]}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" aria-hidden="true" />
              <span className="text-xs font-semibold text-blue-100">{SITE_TEXT.online[lang]}</span>
              <button
                type="button"
                onClick={handleStartOver}
                title={SITE_TEXT.startOver[lang]}
                aria-label={SITE_TEXT.startOver[lang]}
                className="ml-2 text-white/60 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
              >
                <Repeat className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Upcoming event (Approved §2.3): hides itself after the event day */}
          {eventUpcoming && !eventHidden && (
            <div className="flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-pedi-orange-50 to-amber-50 border-b border-pedi-orange-100">
              <div className="relative flex-shrink-0 w-10 h-10" aria-hidden="true">
                {CONFETTI.map((piece) => (
                  <span
                    key={piece.color}
                    className={`absolute left-1/2 top-1/2 -ml-1 -mt-1 w-2 h-2 rounded-sm opacity-0 motion-safe:animate-confetti ${piece.color}`}
                    style={{ '--dx': piece.dx, '--dy': piece.dy } as CSSProperties}
                  />
                ))}
                <div className="relative w-10 h-10 rounded-full bg-white border border-pedi-orange-200 shadow-sm flex items-center justify-center">
                  <PartyPopper className="w-5 h-5 text-pedi-orange-500 motion-safe:animate-wiggle" />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-pedi-orange-700 bg-pedi-orange-100 px-2 py-0.5 rounded-full">
                  {UPCOMING_EVENT.badge[lang]}
                </span>
                <p className="text-sm font-bold text-gray-900 mt-1">
                  {UPCOMING_EVENT.name[lang]} · {UPCOMING_EVENT.date[lang]}
                </p>
                <p className="text-xs text-gray-600">{UPCOMING_EVENT.deadline[lang]}</p>
              </div>
              {!formOpen && (
                <button
                  type="button"
                  onClick={handleEventInterest}
                  className="flex-shrink-0 text-xs font-semibold bg-pedi-orange-500 hover:bg-pedi-orange-600 text-white px-3 py-2 rounded-lg shadow-sm transition-colors"
                >
                  {UPCOMING_EVENT.interested[lang]}
                </button>
              )}
              <button
                type="button"
                onClick={() => setEventHidden(true)}
                title={UPCOMING_EVENT.dismiss[lang]}
                aria-label={UPCOMING_EVENT.dismiss[lang]}
                className="flex-shrink-0 text-gray-400 hover:text-gray-600 p-1 rounded-md hover:bg-white/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            <div className="space-y-4" role="log" aria-live="polite">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  ref={i === messages.length - 1 ? lastMsgRef : undefined}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} items-end gap-2`}
                >
                  {msg.role === 'bot' && (
                    <div className="w-7 h-7 bg-white border border-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mb-0.5 overflow-hidden shadow-sm">
                      <img src="/pediplace-logo.png" alt="" className="w-full h-full object-contain p-0.5" />
                    </div>
                  )}
                  <p
                    className={`max-w-[82%] px-4 text-sm leading-relaxed whitespace-pre-line break-words ${
                      msg.role === 'user'
                        ? 'py-2.5 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl rounded-br-sm'
                        : 'py-3 bg-gray-50 border border-gray-100 text-gray-800 rounded-2xl rounded-bl-sm'
                    }`}
                  >
                    {typeof msg.text === 'string' ? msg.text : withLinks(msg.text[lang])}
                  </p>
                </div>
              ))}
            </div>
            {/* Example questions, until the visitor asks something */}
            {messages.length === 1 && !formOpen && (
              <div className="pl-9">
                <p className="text-[11px] font-semibold text-gray-500 mb-2">{TRY_ASKING[lang]}</p>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLE_QUESTIONS.filter((q) => eventUpcoming || !q.en.includes('Play for a Purpose'))
                    .slice(0, allExamples ? undefined : EXAMPLES_SHOWN)
                    .map((q) => (
                    <button
                      key={q.en}
                      type="button"
                      onClick={() => ask(q)}
                      className="text-xs bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-full transition-colors"
                    >
                      {q[lang]}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAllExamples(!allExamples)}
                    aria-expanded={allExamples}
                    className="text-xs font-semibold text-gray-500 hover:text-blue-700 px-2 py-1.5 underline underline-offset-2"
                  >
                    {(allExamples ? FEWER_QUESTIONS : MORE_QUESTIONS)[lang]}
                  </button>
                </div>
              </div>
            )}
            {formOpen && (
              <InquiryForm
                lang={lang}
                initialInterest={formInterest}
                onSuccess={handleFormSuccess}
                onCancel={() => setFormOpen(false)}
              />
            )}
          </div>

          {/* Menu and free-text question, hidden while the form is open */}
          {!formOpen && (
            <div className="border-t border-gray-100 bg-gray-50/50 px-5 py-3 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {SITE_MENU.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMenu(item)}
                    className="text-xs font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 px-3 py-2.5 rounded-xl transition-all"
                  >
                    {item.label[lang]}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit}>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={SITE_TEXT.inputLabel[lang]}
                    aria-label={SITE_TEXT.inputLabel[lang]}
                    autoComplete="off"
                    maxLength={500}
                    className="flex-1 min-w-0 text-sm bg-white border border-gray-200 text-gray-800 px-4 py-2.5 rounded-xl focus:outline-none focus:border-blue-400 placeholder-gray-400"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label={SITE_TEXT.send[lang]}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white p-2.5 rounded-xl transition-colors shadow-sm"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[11px] text-gray-500 mt-2">{SITE_TEXT.privacyNote[lang]}</p>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
