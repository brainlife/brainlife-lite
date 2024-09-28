import hash from 'object-hash';

export function formatDatatypeToShortName(datatypeName: string) {
    let tokens = datatypeName.split('/');
    if (tokens.length > 1) tokens = tokens.splice(1);
    return tokens.join('/');
}

export const datatypesAreCompatible = (
    datatypeInput: { datatypeId: string | undefined; datatypeTags: string[] | undefined },
    datatypeComparison: { datatypeId: string | undefined; datatypeTags: string[] | undefined },
    exact: boolean
) => {
    if (
        !datatypeInput.datatypeId ||
        !datatypeComparison.datatypeId ||
        !datatypeInput.datatypeTags ||
        !datatypeComparison.datatypeTags
    )
        return false;

    return (
        datatypeInput.datatypeId === datatypeComparison.datatypeId &&
        datatypeTagsMatch(datatypeInput.datatypeTags, datatypeComparison.datatypeTags, exact)
    );
};

// we are assuming that SPECIFIC => GENERIC is ok, i.e. t1 [ACPC_ALIGNED] => t1
// we are assuming that GENERIC => SPECIFIC is not ok, i.e. t1 => t1 [ACPC_ALIGNED]
export const datatypeTagsMatch = (inputDatatypeTags: string[], datatypeTagsToCompare: string[], exact: boolean) => {
    if (exact) {
        const sortedA = inputDatatypeTags.sort();
        const sortedB = datatypeTagsToCompare.sort();
        return (
            sortedA.length === sortedB.length && sortedA.every((datatypeTagA, index) => datatypeTagA === sortedB[index])
        );
    }
    return inputDatatypeTags.every((datatypeTagToCompare) => {
        if (datatypeTagToCompare[0] === '!') {
            return !datatypeTagsToCompare.includes(datatypeTagToCompare.substring(1));
        } else {
            return datatypeTagsToCompare.includes(datatypeTagToCompare);
        }
    });
};

// this combination of inputs ensures uniqueness across all data types: DatatypeId x DatatypeTags. Multiple datasets may have the same identifier
export function createDatatypeIdentifier(datatypeId: string, datatypeTags: string[]) {
    return hash(
        {
            datatypeId,
            datatypeTags: datatypeTags || [],
        },
        { unorderedArrays: true, unorderedObjects: true }
    );
}
