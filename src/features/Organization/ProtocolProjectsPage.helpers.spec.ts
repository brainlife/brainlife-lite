import { expect, it } from 'vitest';
import { sessionsText } from './ProtocolProjectsPage.helpers';

it('counts sessions, naming accepted and rejected only when there are some', () => {
    expect(sessionsText({ passed: 12, flagged: 1, accepted: 0, rejected: 0 })).toBe('12 passed · 1 flagged');
    expect(sessionsText({ passed: 0, flagged: 0, accepted: 2, rejected: 1 })).toBe(
        '0 passed · 0 flagged · 2 accepted · 1 rejected'
    );
});
