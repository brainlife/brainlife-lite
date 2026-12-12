import { IDataType } from '@/domains/app/App.model';
import hash from 'object-hash';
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
