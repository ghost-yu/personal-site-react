// The imported photos only have a known month. Ignore any placeholder day.
function month(part: string): string {
  const [year, month] = part.split('-');
  return month ? `${year} 年 ${Number(month)} 月` : `${year} 年`;
}

export function formatPeriod(date: string, ongoing = false): string {
  const [from, to] = date.split('/');
  if (to) return `${month(from)} – ${month(to)}`;
  return ongoing ? `${month(from)} 至今` : month(from);
}
