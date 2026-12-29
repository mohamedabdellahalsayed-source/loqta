// Utility helper functions

/**
 * Format price with Egyptian Pound currency
 */
export function formatPrice(price: number, currency: string = 'EGP'): string {
  return new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Format date in Arabic
 */
export function formatDate(date: Date): string {
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

  // Less than a minute
  if (diff < 60) {
    return 'الآن';
  }

  // Less than an hour
  if (diff < 3600) {
    const minutes = Math.floor(diff / 60);
    return `منذ ${minutes} ${minutes === 1 ? 'دقيقة' : 'دقائق'}`;
  }

  // Less than a day
  if (diff < 86400) {
    const hours = Math.floor(diff / 3600);
    return `منذ ${hours} ${hours === 1 ? 'ساعة' : 'ساعات'}`;
  }

  // Less than a week
  if (diff < 604800) {
    const days = Math.floor(diff / 86400);
    return `منذ ${days} ${days === 1 ? 'يوم' : 'أيام'}`;
  }

  // Format as date
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

/**
 * Truncate text to specified length
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}
