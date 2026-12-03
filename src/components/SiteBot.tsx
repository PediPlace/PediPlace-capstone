import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Send } from 'lucide-react';
import { SITE_MENU, SITE_TEXT } from '../data/siteContent';
import type { SiteMenuItem } from '../data/siteContent';
import InquiryForm from './InquiryForm';
import { isMedicalQuestion } from '../utils/medicalQuestion';
import type { Lang } from '../utils/translations';

/* Bot messages keep both languages so the toggle re-translates the whole chat */
type SiteBotMsg =
  | { role: 'bot'; text: Record<Lang, string> }
  | { role: 'user'; text: string | Record<Lang, string> };

const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'es', label: 'Español' },
];

/* Turns email addresses in our own content into clickable links */
function withEmailLinks(text: string) {
  return text.split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/).map((part, i) =>
    i % 2 === 1 ? (
      <a key={i} href={`mailto:${part}`} className="text-pedi-700 underline">{part}</a>
    ) : (
      part
    )
  );
}

export default function SiteBot() {
  const [lang, setLang] = useState<Lang>('en');
  const [input, setInput] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  // Chat is kept in memory only: nothing is stored or sent anywhere.
  const [messages, setMessages] = useState<SiteBotMsg[]>([{ role: 'bot', text: SITE_TEXT.welcome }]);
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const question = input.trim();
    if (!question) return;
    const reply = isMedicalQuestion(question) ? SITE_TEXT.medical : SITE_TEXT.fallback;
    setMessages((prev) => [...prev, { role: 'user', text: question }, { role: 'bot', text: reply }]);
    setInput('');
  };

  return (
    <div className="h-full bg-gradient-to-br from-pedi-50 via-white to-pedi-100 flex items-center justify-center sm:p-4">
      <main className="w-full max-w-xl h-full sm:max-h-[720px] flex flex-col bg-white sm:border border-pedi-100 sm:rounded-2xl shadow-xl shadow-pedi-500/10 overflow-hidden">
        {/* Header */}
        <header className="flex items-center gap-3 px-5 py-4 bg-pedi-700 text-white">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
            <img src="/pediplace-logo.png" alt="" className="w-full h-full object-contain p-0.5" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold">{SITE_TEXT.title[lang]}</h1>
            <p className="text-xs text-pedi-100">{SITE_TEXT.subtitle[lang]}</p>
          </div>
          <div className="flex rounded-xl overflow-hidden border border-white/40 flex-shrink-0">
            {LANGS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                lang={id}
                aria-pressed={lang === id}
                onClick={() => setLang(id)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                  lang === id ? 'bg-white text-pedi-700' : 'text-white hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <div className="space-y-4" role="log" aria-live="polite">
            {messages.map((msg, i) => (
              <div key={i} ref={i === messages.length - 1 ? lastMsgRef : undefined} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <p
                  className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line break-words ${
                    msg.role === 'user'
                      ? 'bg-pedi-700 text-white rounded-br-sm'
                      : 'bg-gray-50 border border-gray-100 text-gray-800 rounded-bl-sm'
                  }`}
                >
                  {typeof msg.text === 'string' ? msg.text : withEmailLinks(msg.text[lang])}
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
          <>
            {/* Menu */}
            <div className="grid grid-cols-2 gap-2 px-5 py-3 border-t border-gray-100">
              {SITE_MENU.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleMenu(item)}
                  className="text-xs font-semibold text-pedi-700 bg-pedi-50 border border-pedi-200 hover:bg-pedi-100 rounded-xl px-3 py-2.5 transition-colors"
                >
                  {item.label[lang]}
                </button>
              ))}
            </div>

            {/* Free-text question */}
            <form onSubmit={handleSubmit} className="px-5 pb-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={SITE_TEXT.inputLabel[lang]}
                  aria-label={SITE_TEXT.inputLabel[lang]}
                  autoComplete="off"
                  maxLength={500}
                  className="flex-1 min-w-0 text-sm bg-gray-50 border border-gray-200 text-gray-900 px-4 py-2.5 rounded-xl focus:outline-none focus:border-pedi-400 focus:ring-2 focus:ring-pedi-100"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label={SITE_TEXT.send[lang]}
                  className="bg-pedi-700 hover:bg-pedi-800 disabled:opacity-40 text-white p-2.5 rounded-xl transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-gray-500 mt-2">{SITE_TEXT.privacyNote[lang]}</p>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
