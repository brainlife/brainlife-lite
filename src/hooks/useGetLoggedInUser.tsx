import { getAuth } from '@/Auth';
import useGetUserById from './useGetUserById';

function useGetLoggedInUser() {
    const { payload, jwt } = getAuth();
    const { data, isLoading, isError } = useGetUserById(payload?.sub?.toString());
    if (!jwt || !payload?.sub)
        return {
            data: null,
            isLoading: false,
            isError: false,
        };

    return { data, isLoading, isError };
}

export default useGetLoggedInUser;
