/**
 * Utility functions for MarStore
 */

/**
 * Formats a number to Indonesian Rupiah (IDR)
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Formats a number with dot thousand separators
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('id-ID').format(num);
}

/**
 * Formats a date string (YYYY-MM-DD) to Indonesian style date
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  // Try to parse standard YYYY-MM-DD
  const parts = dateStr.split(' ')[0].split('-');
  if (parts.length === 3) {
    const year = parts[0];
    const monthIndex = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    
    return `${day} ${months[monthIndex] || ''} ${year}`;
  }
  
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch (e) {
    return dateStr;
  }
}

/**
 * Formats a datetime string (YYYY-MM-DD HH:MM) to Indonesian style datetime
 */
export function formatDateTime(dateTimeStr: string): string {
  if (!dateTimeStr) return '';
  const parts = dateTimeStr.split(' ');
  const dateFormatted = formatDate(parts[0]);
  const time = parts[1] ? `, ${parts[1]}` : '';
  return `${dateFormatted}${time}`;
}
