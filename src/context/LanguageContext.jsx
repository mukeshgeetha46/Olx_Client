import { createContext, useContext, useEffect, useState } from 'react';
import { languages, translate } from '../utils/translations.js';

const LanguageContext = createContext(null);
const storageKey = 'quicksell-language';

function initialLanguage() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (languages.some(({ code }) => code === saved)) return saved;
  } catch {
    // The language can still be changed for this session.
  }
  return 'en';
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(initialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      // The current selection still applies.
    }
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: (text, values) => translate(language, text, values) }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
