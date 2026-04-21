import { ZONAS_MONTEVIDEO } from './constants';

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-UY', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-UY', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatTimeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'hace un momento';
  if (diffMins < 60) return `hace ${diffMins} min`;
  if (diffHours < 24) return `hace ${diffHours}h`;
  if (diffDays === 1) return 'ayer';
  if (diffDays < 7) return `hace ${diffDays} días`;
  return formatDateShort(dateStr);
}

export function zoneFromAddress(text: string | null): string {
  if (!text) return 'Sin zona';
  const lower = text.toLowerCase();

  for (const [zona, keywords] of Object.entries(ZONAS_MONTEVIDEO)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) return zona;
    }
  }

  return 'Sin zona';
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return '—';
  return new Intl.NumberFormat('es-UY', {
    style: 'currency',
    currency: 'UYU',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 3) + '...';
}

export function phoneToWhatsApp(phone: string): string {
  // Remove non-numeric except leading +
  const clean = phone.replace(/[^\d+]/g, '');
  // Remove + for wa.me link
  return clean.replace(/^\+/, '');
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const number = phoneToWhatsApp(phone);
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${number}?text=${encoded}`;
}
