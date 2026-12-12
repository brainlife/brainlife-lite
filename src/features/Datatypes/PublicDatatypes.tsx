import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { useQuery } from '@tanstack/react-query';
import DatatypesListView from './components/DatatypesListView';

function PublicDatatypes() {
    const { data, isLoading, isError } = useQuery(datatypeQueries.list());

    return (
        <DatatypesListView
            title="Datatypes"
            description="Browse the datatypes used across brainlife.io — standardized formats for neuroimaging and related data that apps accept as input and produce as output."
            datatypes={data ?? []}
            isLoading={isLoading}
            isError={isError}
            emptyListMessage="No datatypes are available yet."
            showPopular
        />
    );
}

export default PublicDatatypes;
