import DatatypeChip from '@/components/DatatypeChips';
import type { DataTableCellContext } from '../hooks/useDataTableState';

export function DataTableAnnotationsCell({ getValue }: DataTableCellContext) {
    const annotations = getValue<string[]>() ?? [];
    return (
        <>
            {annotations.map((annotation) => (
                <DatatypeChip
                    key={annotation}
                    textContent={annotation}
                    displayMode="single-line-all"
                    variant="outlined"
                    datatypeTagStyles={{
                        fontSize: 9,
                        height: 13,
                        padding: 1,
                        margin: 2,
                    }}
                />
            ))}
        </>
    );
}
