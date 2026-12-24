const TIME_ZONE = 'Europe/Moscow';

function getParts(date: Date | string, withTime: boolean) {
  const formatter = new Intl.DateTimeFormat('ru-RU', {
    timeZone: TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...(withTime
      ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }
      : {}),
  });

  return Object.fromEntries(
    formatter.formatToParts(new Date(date)).map((p) => [p.type, p.value]),
  ) as Record<string, string>;
}

// dd.mm.yyyy
export function formatDate(date: Date | string): string {
  const p = getParts(date, false);
  return `${p.day}.${p.month}.${p.year}`;
}

// dd.mm.yyyy hh:mm
export function formatDateTime(date: Date | string): string {
  const p = getParts(date, true);
  return `${p.day}.${p.month}.${p.year} ${p.hour}:${p.minute}`;
}
