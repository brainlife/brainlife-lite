import { Row } from '@tanstack/react-table';

export function filterDateFunction<T>(
    row: Row<T>,
    colId: string,
    filter: [string | undefined, string | undefined] | undefined
) {
    const value = row.getValue<string | undefined>(colId);
    const from = filter?.[0];
    const to = filter?.[1];
    if (!value) return true;
    if (!from && !to) return true;

    const valueDate = new Date(value);
    const fromDate = from ? new Date(`${from}T00:00:00Z`) : null;
    const toDate = to ? new Date(`${to}T23:59:59.999Z`) : null;

    return (!fromDate || valueDate >= fromDate) && (!toDate || valueDate <= toDate);
}
