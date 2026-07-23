import Datatype from '@/components/Datatype';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { useQuery } from '@tanstack/react-query';
import { DataTableCellContext } from '../hooks/useDataTableState';

/** Reused by Collection table; row type differs between tables. */
function DataTableDatypeCell({ column, row, getValue }: DataTableCellContext) {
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
