import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enTranslations from './locales/en.json';
import heTranslations from './locales/he.json';
import arTranslations from './locales/ar.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslations },
      he: { translation: heTranslations },
      ar: { translation: arTranslations }
    },
    lng: 'he', // Set Hebrew as default
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    }
  });

// Set initial RTL
const isRTL = i18n.language === 'ar' || i18n.language === 'he';
document.dir = isRTL ? 'rtl' : 'ltr';
document.documentElement.lang = i18n.language;

// Listen for language changes
i18n.on('languageChanged', (lng) => {
  const isRTL = lng === 'ar' || lng === 'he';
  document.dir = isRTL ? 'rtl' : 'ltr';
  document.documentElement.lang = lng;
});

export default i18n;