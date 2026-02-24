import { formatDistanceToNow, parseISO, isValid, format } from 'date-fns';

export function formatRelative(dateString: string): string {
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return 'Unknown date';
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return 'Unknown date';
  }
}

export function formatAbsolute(dateString: string): string {
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return '';
    return format(date, 'MMMM d, yyyy');
  } catch {
    return '';
  }
}
