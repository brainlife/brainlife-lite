import Datatype from '@/components/Datatype';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { ICollectionDataset } from '@/models/Dataset.model';
import { useQuery } from '@tanstack/react-query';
import { CellContext } from '@tanstack/react-table';

function CollectionDataTableDatatypeCell({ column, row, getValue }: CellContext<ICollectionDataset, unknown>) {
    const value = getValue<string>();
    const { data, isLoading } = useQuery(datatypeQueries.datatypeMap());
    const datatype = data?.get(value)?.datatype;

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
