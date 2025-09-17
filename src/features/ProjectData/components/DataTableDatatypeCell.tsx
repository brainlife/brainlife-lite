import Datatype from '@/components/Datatype';
import useGetDatatypesMap from '@/hooks/useGetDatatypesMap';
import { IDataset } from '@/models/Dataset.model';
import { CellContext } from '@tanstack/react-table';

function DataTableDatypeCell({ column, row, getValue }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();
    const { data, isLoading } = useGetDatatypesMap();
    const datatype = data?.get(value);

    if (!value || isLoading || !data || !datatype) return null;

    const hasGroupAnalysis = datatype?.groupAnalysis ?? false;
    const datatypeTags = (datatype?.datatype_tags ?? []).map((datatypeTag) => {
        return typeof datatypeTag === 'string' ? datatypeTag : datatypeTag.datatype_tag;
    });

    if (column.getIsGrouped() && row.depth === 0) {
        return (
            <Datatype
                name={datatype.name || ''}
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
                name={datatype.name || ''}
                supportsGroupAnalysis={hasGroupAnalysis}
                datatypeTags={datatypeTags}
                useShortName
                annotations={[]}
                displayMode="single-line-all"
            />
        );
    }
}

export default DataTableDatypeCell;
