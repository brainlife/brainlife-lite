import axiosInstance from '@/app/axios.config';

/** Signs a JWT for another user (admin only). Without `ttl` the auth service uses its default lifetime. */
export async function fetchUserJwt(userId: number, ttl?: string) {
    const query = ttl === undefined ? '' : `?ttl=${encodeURIComponent(ttl)}`;
    const response = await axiosInstance.get<{ jwt: string }>(
        `${import.meta.env.VITE_AUTH_API_URL}jwt/${userId}${query}`
    );
    return response.data.jwt;
}
