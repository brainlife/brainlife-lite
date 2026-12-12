import Datatype from '@/domains/datatype/Datatype';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { ICollectionDataset } from '@/domains/dataset/Dataset.model';
import { useQuery } from '@tanstack/react-query';
import { CellContext } from '@tanstack/react-table';

function CollectionDataTableDatatypeCell({ getValue }: CellContext<ICollectionDataset, unknown>) {
    const value = getValue<string>();
    const { data, isLoading } = useQuery(datatypeQueries.datatypeMap());
    const datatype = data?.get(value)?.datatype;

    if (!value || isLoading || !data || !datatype) return null;

    const datatypeTags = (datatype.datatype_tags ?? []).map((datatypeTag) => {
        return typeof datatypeTag === 'string' ? datatypeTag : datatypeTag.datatype_tag;
    });

    return (
        <Datatype
            name={datatype.name || ''}
            supportsGroupAnalysis={datatype.groupAnalysis ?? false}
            datatypeTags={datatypeTags}
            useShortName
            annotations={[]}
            displayMode="single-line-all"
        />
    );
}

export default CollectionDataTableDatatypeCell;
