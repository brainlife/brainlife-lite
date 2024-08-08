export const generateDatatypeId = (datatypeId: string, datatypeTypeTags: string[]) => {
    const tagsAsString = datatypeTypeTags.sort().join(',');
    return `${datatypeId}|${tagsAsString}`;
};

export function formatDatatypeToShortName(datatypeName: string) {
    let tokens = datatypeName.split('/');
    if (tokens.length > 1) tokens = tokens.splice(1);
    return tokens.join('/');
}
