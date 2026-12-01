export function formatCurrency(value) {
  return value == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}

export function formatNumber(value) {
  return value == null ? '—' : new Intl.NumberFormat('en-US').format(value);
}

export function formatDuration(sec) {
  const date = new Date(0);
  date.setSeconds(sec ?? 0);
  return date.toISOString().substring(14, 19);
}

export function formatReleaseDate(date) {
  const dateObj = new Date(Date.parse(date));
  return dateObj.toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export function formatSpecialty(specialty) {
  return specialty?.replace(/\|/g, ' | ') ?? 'Unknown specialty';
}

export function formatNameReverse(firstName, lastName) {
  return firstName ? `${lastName}, ${firstName}` : lastName;
}

export function formatName(firstName, lastName) {
  return firstName ? `${firstName} ${lastName}` : lastName;
}
