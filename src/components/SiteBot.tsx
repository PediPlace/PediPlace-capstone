import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Repeat, Send } from 'lucide-react';
import { SITE_MENU, SITE_TEXT, SPANISH_ENABLED } from '../data/siteContent';
import type { SiteMenuItem } from '../data/siteContent';
import InquiryForm from './InquiryForm';
import { isMedicalQuestion } from '../utils/medicalQuestion';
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
  // Chat is kept in memory only: nothing is stored or sent anywhere.
  const [messages, setMessages] = useState<SiteBotMsg[]>(WELCOME);
  const lastMsgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (messages.length > 1) lastMsgRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleMenu = (item: SiteMenuItem) => {
    setMessages((prev) => [...prev, { role: 'user', text: item.label }, { role: 'bot', text: item.body }]);
    if (item.id === 'volunteer') setFormOpen(true);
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
    const reply = isMedicalQuestion(question) ? SITE_TEXT.medical : SITE_TEXT.fallback;
    setMessages((prev) => [...prev, { role: 'user', text: question }, { role: 'bot', text: reply }]);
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
          {/* Hidden until Angelica approves the Spanish text (SPANISH_ENABLED) */}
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
            {formOpen && (
              <InquiryForm lang={lang} onSuccess={handleFormSuccess} onCancel={() => setFormOpen(false)} />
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
