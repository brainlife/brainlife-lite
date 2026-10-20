export function formatResultCount(filteredCount: number, totalCount: number, noun: string) {
    const plural = `${noun}s`;
    if (filteredCount === totalCount) {
        return `${filteredCount} ${filteredCount === 1 ? noun : plural}`;
    }
    return `Showing ${filteredCount} of ${totalCount} ${plural}`;
}
