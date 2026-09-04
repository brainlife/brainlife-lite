import { useAuth } from '@/contexts/AuthContext';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { useQuery } from '@tanstack/react-query';
import DatatypesListView from './components/DatatypesListView';

function MyDatatypes() {
    const { auth } = useAuth();
    const userSub = auth.payload.sub?.toString();
    const { data, isLoading, isError } = useQuery(datatypeQueries.mine(userSub));

    return (
        <DatatypesListView
            title="My Datatypes"
            description="Datatypes you administer — standardized formats for neuroimaging and related data that apps accept as input and produce as output."
            datatypes={data ?? []}
            isLoading={isLoading}
            isError={isError}
            emptyListMessage="You do not administer any datatypes yet."
        />
    );
}

export default MyDatatypes;
