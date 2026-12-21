import axios from 'axios';

const axiosInstance = axios.create({
    headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        Accept: 'application/json',
    },
});

axiosInstance.interceptors.request.use((config) => {
    const jwt = localStorage.getItem('jwt');
    if (!jwt) return config;
    if (!config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${jwt}`;
    }
    return config;
});

export default axiosInstance;
