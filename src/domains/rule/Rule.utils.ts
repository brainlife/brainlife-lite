export function composeOutputTag(ruleName: string) {
    let tag = ruleName || new Date().toLocaleDateString();
    tag = tag.toLowerCase().replace(/\W/g, '_');
    return tag;
}
