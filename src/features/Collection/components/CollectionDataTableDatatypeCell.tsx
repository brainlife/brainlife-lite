import Datatype from '@/components/Datatype';
import useGetDatatypesMap from '@/hooks/useGetDatatypesMap';
import { ICollectionDataset } from '@/models/Dataset.model';
import { CellContext } from '@tanstack/react-table';

function CollectionDataTableDatatypeCell({ column, row, getValue }: CellContext<ICollectionDataset, unknown>) {
    const value = getValue<string>();
    const { data, isLoading } = useGetDatatypesMap();
    const datatype = data?.get(value);

    if (!value || isLoading || !data || !datatype) return null;

    const hasGroupAnalysis = datatype.groupAnalysis ?? false;
    const datatypeTags = (datatype?.datatype_tags ?? []).map((datatypeTag) => {
        return typeof datatypeTag === 'string' ? datatypeTag : datatypeTag.datatype_tag;
    });

    if (column.getIsGrouped() && row.depth === 0) {
        return (
            <Datatype
                name={value}
                supportsGroupAnalysis={hasGroupAnalysis}
                datatypeTags={[]}
                useShortName
                annotations={[]}
                displayMode="single-line-all"
            />
        );
    } else {
        return (
            <Datatype
                name={value}
                supportsGroupAnalysis={hasGroupAnalysis}
                datatypeTags={datatypeTags}
                useShortName
                annotations={[]}
                displayMode="single-line-all"
            />
        );
    }
}

export default CollectionDataTableDatatypeCell;
