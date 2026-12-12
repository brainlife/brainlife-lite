import { IDataType } from '@/domains/app/App.model';
import hash from 'object-hash';
import { IProject } from '@/domains/project/Project.model';
import { getId } from '@/lib/common';

export function normalizeDatatypeTagList(tags: (string | { datatype_tag?: string })[] | undefined): string[] {
    if (!tags?.length) return [];
    const normalized = tags
        .map((tag) => (typeof tag === 'string' ? tag : tag.datatype_tag))
        .filter((tag): tag is string => !!tag);
    return [...new Set(normalized)];
}

export const legacyBrainlifeStringToColor = (stringArg: string) => {
    const hash = stringArg.split('').reduce((a, b) => {
        a = (a << 5) - a + b.charCodeAt(0);
        return a & a;
    }, 0);
    const numhash = Math.abs(hash + 120) % 360;
    return `hsl(${numhash}, 50%, 55%)`;
};

export function formatDatatypeToShortName(datatypeName: string) {
    let tokens = datatypeName.split('/');
    if (tokens.length > 1) tokens = tokens.splice(1);
    return tokens.join('/');
}

export const datatypesAreCompatible = (
    datatypeInput: { datatype: string | IDataType | undefined; datatypeTags: string[] | undefined },
    datatypeComparison: { datatype: string | IDataType | undefined; datatypeTags: string[] | undefined },
    exact: boolean
) => {
    if (
        !datatypeInput.datatype ||
        !datatypeComparison.datatype ||
        !datatypeInput.datatypeTags ||
        !datatypeComparison.datatypeTags
    )
        return false;

    const datatypeInputId = getId(datatypeInput.datatype);
    const datatypeComparisonId = getId(datatypeComparison.datatype);
    if (!datatypeInputId || !datatypeInputId) return false;

    return (
        datatypeInputId === datatypeComparisonId &&
        tagsMatch(datatypeInput.datatypeTags, datatypeComparison.datatypeTags, exact)
    );
};

// we make the assumption that for datatype tags, SPECIFIC => GENERIC is ok, i.e. t1 [ACPC_ALIGNED] => t1
// we make the assumption that for datatype tags, we are assuming that GENERIC => SPECIFIC is not ok, i.e. t1 => t1 [ACPC_ALIGNED]
// this function is also compatible with regular user tags
export const tagsMatch = (inputTags: string[], tagsToCompare: string[], exact: boolean) => {
    if (exact) {
        const sortedA = inputTags.sort();
        const sortedB = tagsToCompare.sort();
        return (
            sortedA.length === sortedB.length && sortedA.every((datatypeTagA, index) => datatypeTagA === sortedB[index])
        );
    }
    return inputTags.every((inputTagsToCompare) => {
        if (inputTagsToCompare[0] === '!') {
            return !tagsToCompare.includes(inputTagsToCompare.substring(1));
        } else {
            return tagsToCompare.includes(inputTagsToCompare);
        }
    });
};

// this combination of inputs ensures uniqueness across all data types: DatatypeId x DatatypeTags. Multiple datasets may have the same identifier
export function createDatatypeIdentifier(datatypeId: string, datatypeTags: string[], taskId?: string) {
    return hash(
        { datatypeId, taskId: taskId || '', datatypeTags: datatypeTags || [] },
        { unorderedArrays: true, unorderedObjects: true }
    );
}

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
