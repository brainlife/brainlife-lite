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
