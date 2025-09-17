import { ICollectionDataset } from '@/models/Dataset.model';
import { CellContext } from '@tanstack/react-table';
import DatatypeChip from '@/components/DatatypeChips';

function CollectionsDataTableAnnotationsCell({ getValue }: CellContext<ICollectionDataset, unknown>) {
    const annotations = getValue<string[] | undefined>();
    return (
        <>
            {(annotations ?? []).map((annotation) => (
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

export default CollectionsDataTableAnnotationsCell;
