import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUAGES, TRANSLATIONS } from '../data/translations';

const LanguageContext = createContext(null);

const STORAGE_KEY = 'zerin_lang';
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && TRANSLATIONS[saved]) return saved;
    } catch {
      // Ignore storage errors
    }
    return 'ku-sorani';
  });

  const activeLanguage = useMemo(
    () => LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0],
    [lang]
  );

  const t = TRANSLATIONS[lang] || TRANSLATIONS['ku-sorani'];
  const dir = activeLanguage.dir;

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = activeLanguage.htmlLang;
    document.title = t.pageTitle;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang, dir, activeLanguage.htmlLang, t.pageTitle]);

  const toLocalizedDigits = (value) => {
    const str = String(value);
    if (lang === 'en') return str;
    return str.replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)]);
  };

  const formatPrice = (amount) => {
    const formatted = Number(amount || 0).toLocaleString('en-US');
    if (lang === 'en') {
      return `${formatted} IQD`;
    }
    return `${toLocalizedDigits(formatted)} د.ع`;
  };

  const value = {
    lang,
    setLang,
    dir,
    t,
    languages: LANGUAGES,
    toLocalizedDigits,
    formatPrice,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside a LanguageProvider');
  }
  return ctx;
}
