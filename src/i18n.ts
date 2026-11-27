import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  it: {
    translation: {
      language: 'Lingua',
      italian: 'Italiano',
      spanish: 'Spagnolo',
      french: 'Francese',
    },
  },
  es: {
    translation: {
      language: 'Idioma',
      italian: 'Italiano',
      spanish: 'Español',
      french: 'Francés',
    },
  },
  fr: {
    translation: {
      language: 'Langue',
      italian: 'Italien',
      spanish: 'Espagnol',
      french: 'Français',
    },
  },
};

const getInitialLanguage = () => {
  try {
    const saved = localStorage.getItem('overgear-language');
    return saved === 'es' || saved === 'fr' ? saved : 'it';
  } catch {
    return 'it';
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getInitialLanguage(),
    fallbackLng: 'it',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
