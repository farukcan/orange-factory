/** Display formatting. */

export const bytes = (value: number): string => {
  const units = ["B", "KB", "MB", "GB", "TB"];
  const power = value <= 0 ? 0 : Math.min(units.length - 1, Math.floor(Math.log(value) / Math.log(1024)));
  const scaled = value / 1024 ** power;
  return `${scaled >= 100 || power === 0 ? Math.round(scaled) : scaled.toFixed(1)} ${units[power]}`;
};

export const dateTime = (iso: string, locale: string): string =>
  new Date(iso).toLocaleString(locale, {day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"});
