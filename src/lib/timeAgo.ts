import { MS_PER_HOUR } from './durations';

/** "just now", "5 h ago", "3 days ago" */
export function timeAgo(date: string, now = Date.now()): string {
    const hours = Math.round((now - new Date(date).valueOf()) / MS_PER_HOUR);
    if (hours < 1) return 'just now';
    if (hours < 24) return `${hours} h ago`;
    const days = Math.round(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
}
