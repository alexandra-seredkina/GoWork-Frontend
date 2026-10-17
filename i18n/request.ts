import { getRequestConfig } from 'next-intl/server';
import { routing, isSupportedLocale, type AppLocale } from './routing';
import enMessages from '../messages/en.json';
import ruMessages from '../messages/ru.json';
import azMessages from '../messages/az.json';
import ukMessages from '../messages/uk.json';
import arMessages from '../messages/ar.json';
import trMessages from '../messages/tr.json';

const messagesByLocale: Record<AppLocale, typeof enMessages> = {
  en: enMessages,
  ru: ruMessages,
  az: azMessages,
  uk: ukMessages,
  ar: arMessages,
  tr: trMessages,
};

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale: AppLocale = isSupportedLocale(requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: messagesByLocale[locale],
  };
});
