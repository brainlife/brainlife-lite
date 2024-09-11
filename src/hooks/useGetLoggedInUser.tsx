import useAuth from './useAuth';
import useGetUserById from './useGetUserById';

function useGetLoggedInUser() {
    const { payload } = useAuth();
    const { data, isLoading, isError } = useGetUserById(payload?.sub?.toString());

    if (!payload)
        return {
            data: null,
            isLoading: false,
            isError: true,
        };

    return { data, isLoading, isError };
}

export default useGetLoggedInUser;
