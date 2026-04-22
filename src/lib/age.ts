import { differenceInDays, differenceInMonths, differenceInYears, format, parseISO } from 'date-fns';
import { tr, enUS } from 'date-fns/locale';
import { strings, Lang } from '../i18n/strings';

function interp(s: string, params: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''));
}

export function ageAt(birthdate: string, at: string | Date = new Date(), lang: Lang = 'tr'): string {
  const b = typeof birthdate === 'string' ? parseISO(birthdate) : birthdate;
  const d = typeof at === 'string' ? parseISO(at) : at;
  const s = strings[lang].age;

  if (d < b) {
    const daysBefore = differenceInDays(b, d);
    if (daysBefore >= 28) {
      const weeks = Math.round(daysBefore / 7);
      return interp(s.pregnancyWeeks, { w: weeks });
    }
    return interp(s.pregnancyDays, { d: daysBefore });
  }

  const years = differenceInYears(d, b);
  const months = differenceInMonths(d, b) - years * 12;
  const days = differenceInDays(d, new Date(b.getFullYear() + years, b.getMonth() + months, b.getDate()));
  if (years > 0) return interp(s.yearsMonths, { y: years, m: months });
  if (months > 0) return interp(s.monthsDays, { m: months, d: days });
  if (days === 0) return s.born;
  return interp(s.days, { d: days });
}

export function monthLabel(date: string | Date, lang: Lang = 'tr'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'LLLL yyyy', { locale: lang === 'tr' ? tr : enUS });
}

export function monthShort(date: string | Date, lang: Lang = 'tr'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'LLLL', { locale: lang === 'tr' ? tr : enUS });
}

export function dayLabel(date: string | Date, lang: Lang = 'tr'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'd MMMM yyyy, EEEE', { locale: lang === 'tr' ? tr : enUS });
}

export function yearsBetween(birthdate: string, now = new Date()): number[] {
  const startYear = parseISO(birthdate).getFullYear();
  const endYear = now.getFullYear();
  const arr: number[] = [];
  for (let y = endYear; y >= startYear; y--) arr.push(y);
  return arr;
}

export const MONTHS = {
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
