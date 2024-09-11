// we are assuming that SPECIFIC => GENERIC is ok, i.e. t1 [ACPC_ALIGNED] => t1
// we are assuming that GENERIC => SPECIFIC is not ok, i.e. t1 => t1 [ACPC_ALIGNED]
export const datatypeTagsMatch = (inputDatatypeTags: string[], datatypeTagsToCompare: string[]) => {
    return inputDatatypeTags.every((datatypeTagToCompare) => {
        if (datatypeTagToCompare[0] === '!') {
            return !datatypeTagsToCompare.includes(datatypeTagToCompare.substring(1));
        } else {
            return datatypeTagsToCompare.includes(datatypeTagToCompare);
        }
    });
};
