import { datatypeQueries } from '@/hooks/datatypeQueries';
import { useQuery } from '@tanstack/react-query';

function useGetAllDatatypes() {
    return useQuery(datatypeQueries.list());
}

export default useGetAllDatatypes;
