import type { ComplianceStatus, IComplianceReportRow } from '@/domains/compliance/complianceQueries';
import type { IProjectProtocolEntry } from '@/domains/project/Project.model';

export type StatusChip = {
    label: 'Passed' | 'Flagged' | 'Accepted' | 'Rejected';
    color: 'success' | 'warning' | 'info' | 'error';
};

const CHIPS: Record<ComplianceStatus, StatusChip> = {
    passed: { label: 'Passed', color: 'success' },
    flagged: { label: 'Flagged', color: 'warning' },
    accepted: { label: 'Accepted', color: 'info' },
    rejected: { label: 'Rejected', color: 'error' },
};

export function statusChip(status: ComplianceStatus): StatusChip {
    return CHIPS[status];
}

/** "3 acquisitions · 1 failed · 1 with warnings"; zero counts are left out. */
export function summaryText(summary: IComplianceReportRow['summary']): string {
    const parts = [`${summary.acquisitions} ${summary.acquisitions === 1 ? 'acquisition' : 'acquisitions'}`];
    if (summary.failed > 0) parts.push(`${summary.failed} failed`);
    if (summary.warnings > 0) parts.push(`${summary.warnings} with warnings`);
    return parts.join(' · ');
}

export type CardMode = 'hidden' | 'no-protocol-admin' | 'no-protocol' | 'full';

/** Reports are never public: only the project's own admins, members and guests see the card. */
export function cardMode(args: {
    isAdmin: boolean;
    isMember: boolean;
    isGuest: boolean;
    hasProtocols: boolean;
}): CardMode {
    if (!args.isAdmin && !args.isMember && !args.isGuest) return 'hidden';
    if (!args.hasProtocols) return args.isAdmin ? 'no-protocol-admin' : 'no-protocol';
    return 'full';
}

export const REMOVED_PROTOCOL = '(removed protocol)';

export function visitTypeRows(
    entries: IProjectProtocolEntry[],
    names: Record<string, string | null>
): { label: string; protocolId: string; name: string; version: number }[] {
    return entries.map((entry) => ({
        label: entry.label,
        protocolId: entry.protocol,
        name: names[entry.protocol] ?? REMOVED_PROTOCOL,
        version: entry.version,
    }));
}

/** Same as the warehouse: admins and members decide, guests do not, and only a report posted as flagged. */
export function canDecide(
    roles: { isAdmin: boolean; isMember: boolean },
    report: Pick<IComplianceReportRow, 'posted_status'>
): boolean {
    return (roles.isAdmin || roles.isMember) && report.posted_status === 'flagged';
}

/** A protocol that is gone answers 404 for good: do not retry it, so the header does not stay on "loading". */
export function retryUnlessGone(count: number, error: unknown): boolean {
    const status = (error as { response?: { status?: number } } | null)?.response?.status;
    return status !== 401 && status !== 403 && status !== 404 && count < 3;
}
