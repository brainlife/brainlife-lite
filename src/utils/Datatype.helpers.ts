export const generateDatatypeId = (datatypeId: string, datatypeTypeTags: string[]) => {
    const tagsAsString = datatypeTypeTags.sort().join(',');
    return `${datatypeId}|${tagsAsString}`;
};

export const datatypesAreEqual = (
    datatype1: { datatypeId: string; datatypeTags: string[] },
    datatype2: { datatypeId: string; datatypeTags: string[] }
) => {
    const generatedId1 = generateDatatypeId(datatype1.datatypeId, datatype1.datatypeTags);
    const generatedId2 = generateDatatypeId(datatype2.datatypeId, datatype2.datatypeTags);
    return generatedId1 === generatedId2;
};

export function formatDatatypeToShortName(datatypeName: string) {
    let tokens = datatypeName.split('/');
    if (tokens.length > 1) tokens = tokens.splice(1);
    return tokens.join('/');
}
