/** Escapes regex metacharacters so a string can be used safely inside a RegExp or MongoDB `$regex`. */
export function escapeRegExp(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
