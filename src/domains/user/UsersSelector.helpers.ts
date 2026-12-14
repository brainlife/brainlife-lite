import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';

export function getUserLabel(user: IBrainlifeLiteProfile): string {
    if (user.fullname && user.email) {
        return `${user.fullname} <${user.email}>`;
    }

    return user.fullname || user.username || user.email || user.sub?.toString() || 'Unknown user';
}
