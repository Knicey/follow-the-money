export function formatCurrency(value) {
  return value == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}

export function formatNumber(value) {
  return value == null ? '—' : new Intl.NumberFormat('en-US').format(value);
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
