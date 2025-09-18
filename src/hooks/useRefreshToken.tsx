import { useAuth } from '@/contexts/AuthContext';
import axiosInstance from '@/axios.config';
import { useMutation } from '@tanstack/react-query';

function useRefreshToken() {
    const { validateAndSetJWT } = useAuth();

    return useMutation({
        mutationFn: async () => {
            // we dont need to set the jwt in the headers as this is already done in the axiosInstance interceptor
            const res = await axiosInstance.post<{ jwt: string }>(`${import.meta.env.VITE_AUTH_API_URL}refresh`, {});
            return res.data;
        },
        onSuccess: (data) => {
            // Update the auth state with the new JWT
            if (data.jwt) {
                validateAndSetJWT(data.jwt, true);
            }
        },
    });
}

export default useRefreshToken;
