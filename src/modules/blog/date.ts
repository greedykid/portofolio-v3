/** Tanggal tulisan dibaca sebagai UTC supaya tidak bergeser sehari di zona waktu lain. */
export function postDate(date: string, locale: string): string {
  const d = new Date(date);
  if (!date || Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
