import axios from 'axios';

const axiosInstance = axios.create({
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
});

axiosInstance.interceptors.response.use(
    (response) => response,
    (err) => {
        if (err.response && err.response.status === 401) {
            console.log('nope not allowed');
            return;
        }
        return err;
    }
);

export function setJWTInAxios(jwt: string | undefined) {
    axiosInstance.interceptors.request.use((config) => {
        if (!jwt) return config;
        config.headers.Authorization = `Bearer ${jwt}`;
        return config;
    });
}

export default axiosInstance;
