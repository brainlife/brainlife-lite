import { IProtocolProjectRow } from '@/domains/protocol/protocolQueries';

/** "12 passed · 1 flagged", with accepted and rejected only when there are some */
export function sessionsText(sessions: IProtocolProjectRow['sessions']): string {
    const parts = [`${sessions.passed} passed`, `${sessions.flagged} flagged`];
    if (sessions.accepted) parts.push(`${sessions.accepted} accepted`);
    if (sessions.rejected) parts.push(`${sessions.rejected} rejected`);
    return parts.join(' · ');
}
