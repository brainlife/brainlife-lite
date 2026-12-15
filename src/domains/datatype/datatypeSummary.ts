import { IProject } from '@/domains/project/Project.model';
import { getId } from '@/lib/mongoId';
import { legacyBrainlifeStringToColor } from './datatypeDisplay';

export interface DatatypeTotal {
    datatypeId: string;
    size: number;
    count: number;
    subjects: number;
    projects: number;
}

/** Size, dataset count and subjects per datatype across projects, largest first. */
export function summarizeDatatypes(projects: IProject[]): DatatypeTotal[] {
    const byType = new Map<string, DatatypeTotal>();
    for (const project of projects) {
        for (const detail of project.stats?.datasets?.datatypes_detail ?? []) {
            const datatypeId = getId(detail.type);
            if (!datatypeId) continue;
            const total = byType.get(datatypeId) ?? { datatypeId, size: 0, count: 0, subjects: 0, projects: 0 };
            total.size += detail.size ?? 0;
            total.count += detail.count ?? 0;
            total.subjects += detail.subject_count ?? 0;
            total.projects += 1;
            byType.set(datatypeId, total);
        }
    }
    return [...byType.values()].sort((a, b) => b.size - a.size || b.count - a.count);
}

export interface DatatypeShare {
    label: string;
    share: number; // 0..1 of the total size
    color: string;
}

/** Share of the total size per datatype: the largest `limit` by name (or id), the rest as one "other datatypes" part. */
export function datatypeShares(
    datatypes: DatatypeTotal[],
    nameOf: (datatypeId: string) => string | undefined,
    limit = 6
): DatatypeShare[] {
    const total = datatypes.reduce((sum, datatype) => sum + datatype.size, 0);
    if (!total) return [];
    const rest = datatypes.slice(limit).reduce((sum, datatype) => sum + datatype.size, 0);
    return [
        ...datatypes.slice(0, limit).map((datatype) => {
            const name = nameOf(datatype.datatypeId) ?? datatype.datatypeId;
            return { label: name, share: datatype.size / total, color: legacyBrainlifeStringToColor(name) };
        }),
        ...(rest ? [{ label: 'other datatypes', share: rest / total, color: 'text.disabled' }] : []),
    ];
}
