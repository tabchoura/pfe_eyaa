import { format, formatDistanceToNow, isValid } from 'date-fns';

const safe = (d: string | Date) => {
  const date = new Date(d);
  return isValid(date) ? date : new Date();
};

export const formatDate = (d: string | Date) => format(safe(d), 'MMM dd, yyyy');
export const formatDateTime = (d: string | Date) => format(safe(d), 'MMM dd, yyyy HH:mm');
export const formatTime = (d: string | Date) => format(safe(d), 'HH:mm');
export const timeAgo = (d: string | Date) => formatDistanceToNow(safe(d), { addSuffix: true });
export const formatMonth = (d: string | Date) => format(safe(d), 'MMM yyyy');
