export function paginateItems<T>(items: T[], pageIndex: number, pageSize: number): T[] {
    const start = Math.max(0, pageIndex) * pageSize;
    return items.slice(start, start + pageSize);
}
