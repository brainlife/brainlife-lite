import DatatypeNext from '@/domains/datatype/DatatypeNext';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { useQuery } from '@tanstack/react-query';
import { DataTableCellContext } from '../hooks/useDataTableState';

/** Reused by Collection table; row type differs between tables. */
function DataTableDatypeCell({ row, getValue }: DataTableCellContext) {
    const value = getValue<string>();
    const { data, isLoading } = useQuery(datatypeQueries.datatypeMap());
    const datatype = data?.get(value)?.datatype;

    if (!value || isLoading || !data || !datatype) return null;

    const hasGroupAnalysis = datatype?.groupAnalysis ?? false;
    const datatypeTags = row.original.datatype_tags ?? [];

    return (
        <DatatypeNext
            name={datatype.name || ''}
            supportsGroupAnalysis={hasGroupAnalysis}
            datatypeTags={datatypeTags}
            useShortName
            annotations={[]}
        />
    );
}

export default DataTableDatypeCell;
