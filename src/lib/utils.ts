export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(date: string | Date, locale = 'fr-FR'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(date: string | Date, locale = 'fr-FR'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatMoney(amount: number, currency = 'XOF', locale = 'fr-FR'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPercent(value: number, decimals = 0): string {
  return `${value.toFixed(decimals)}%`;
}

export function timeAgo(date: string | Date, locale = 'fr'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const intervals: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, secs] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count !== 0) return rtf.format(-count, unit);
  }
  return rtf.format(-seconds, 'second');
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function confidenceColor(confidence: number): string {
  if (confidence >= 80) return 'text-brand-secondary';
  if (confidence >= 60) return 'text-brand-warning';
  return 'text-brand-danger';
}

export function confidenceBg(confidence: number): string {
  if (confidence >= 80) return 'bg-brand-secondary/15 text-brand-secondary';
  if (confidence >= 60) return 'bg-brand-warning/15 text-brand-warning';
  return 'bg-brand-danger/15 text-brand-danger';
}

export function riskColor(risk: string): string {
  switch (risk) {
    case 'safe':
      return 'bg-brand-secondary/15 text-brand-secondary';
    case 'medium':
      return 'bg-brand-warning/15 text-brand-warning';
    case 'high':
      return 'bg-brand-danger/15 text-brand-danger';
    default:
      return 'bg-white/10 text-slate-300';
  }
}

export function riskLabel(risk: string): string {
  switch (risk) {
    case 'safe':
      return 'Sûr';
    case 'medium':
      return 'Medium';
    case 'high':
      return 'Élevé';
    default:
      return risk;
  }
}

export function planLabel(plan: string): string {
  switch (plan) {
    case 'free':
      return 'Gratuit';
    case 'premium':
      return 'Premium';
    case 'vip':
      return 'VIP';
    default:
      return plan;
  }
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    active: 'Actif',
    expired: 'Expiré',
    cancelled: 'Annulé',
    pending: 'En attente',
    succeeded: 'Réussi',
    failed: 'Échoué',
    refunded: 'Remboursé',
    won: 'Gagné',
    lost: 'Perdu',
  };
  return map[status] ?? status;
}

export function statusColor(status: string): string {
  switch (status) {
    case 'active':
    case 'succeeded':
    case 'won':
      return 'bg-brand-secondary/15 text-brand-secondary';
    case 'pending':
      return 'bg-brand-warning/15 text-brand-warning';
    case 'failed':
    case 'lost':
    case 'expired':
    case 'cancelled':
      return 'bg-brand-danger/15 text-brand-danger';
    case 'refunded':
      return 'bg-white/10 text-slate-300';
    default:
      return 'bg-white/10 text-slate-300';
  }
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function downloadFile(content: string, filename: string, type = 'text/plain'): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
