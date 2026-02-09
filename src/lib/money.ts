export function formatMXNFromCents(cents: number): string {
  const pesos = cents / 100;
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(pesos);
}
