import Datatype from '@/components/Datatype';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IDataset } from '@/models/Dataset.model';
import { useQuery } from '@tanstack/react-query';
import { CellContext } from '@tanstack/react-table';

function DataTableDatypeCell({ column, row, getValue }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();
    const { data, isLoading } = useQuery(datatypeQueries.datatypeMap());
    const datatype = data?.get(value)?.datatype;

    if (!value || isLoading || !data || !datatype) return null;

    const hasGroupAnalysis = datatype?.groupAnalysis ?? false;
    const datatypeTags = row.original.datatype_tags ?? [];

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
