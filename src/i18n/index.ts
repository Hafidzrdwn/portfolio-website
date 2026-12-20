import { id } from './id';
import { en } from './en';

export const languages = {
  id: { label: 'Bahasa Indonesia', locale: 'id-ID' },
  en: { label: 'English', locale: 'en-GB' },
};

export type Lang = keyof typeof languages;

const dictionaries = { id, en };

export function getLang(currentLocale: string | undefined): Lang {
  return currentLocale === 'id' ? 'id' : 'en';
}

export function useTranslations(currentLocale: string | undefined) {
  return dictionaries[getLang(currentLocale)];
}

export function formatDate(date: Date, lang: Lang) {
  return new Intl.DateTimeFormat(languages[lang].locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

export function formatMonth(month: string, lang: Lang) {
  return new Intl.DateTimeFormat(languages[lang].locale, { month: 'short', year: 'numeric' }).format(new Date(`${month}-01T00:00:00`));
}
