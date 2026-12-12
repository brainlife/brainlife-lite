import axios from 'axios';

const axiosInstance = axios.create({
    headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        Accept: 'application/json',
    },
});

axiosInstance.interceptors.response.use(
    (response) => response,
    (err) => {
        if (err.response && err.response.status === 401) {
            console.log('nope not allowed');
            return Promise.reject(err);
        }
        return Promise.reject(err);
    }
);

axiosInstance.interceptors.request.use((config) => {
    const jwt = localStorage.getItem('jwt');
    if (!jwt) return config;
    if (!config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${jwt}`;
    }
    return config;
});

export default axiosInstance;
