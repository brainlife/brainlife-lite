export function stringMatchesRegex(str: string | undefined, regex: string | undefined) {
    const regexp = new RegExp(regex || '');
    return regexp.test(str || '');
}
