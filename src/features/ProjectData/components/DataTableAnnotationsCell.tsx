import DatatypeChip from '@/components/DatatypeChips';
import { IDataset } from '@/models/Dataset.model';
import { CellContext } from '@tanstack/react-table';

export function DataTableAnnotationsCell({ getValue }: CellContext<IDataset, unknown>) {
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
