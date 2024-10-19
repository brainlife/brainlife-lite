import { IDataType } from '@/models/App.model';
import hash from 'object-hash';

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

    const datatypeInputId = getDatatypeIdFromDatatype(datatypeInput.datatype);
    const datatypeComparisonId = getDatatypeIdFromDatatype(datatypeComparison.datatype);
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
export function createDatatypeIdentifier(datatypeId: string, datatypeTags: string[]) {
    return hash(
        {
            datatypeId,
            datatypeTags: datatypeTags || [],
        },
        { unorderedArrays: true, unorderedObjects: true }
    );
}

export function getDatatypeIdFromDatatype(datatype: string | IDataType | undefined) {
    if (typeof datatype === 'string') return datatype;
    return datatype?._id;
}
