import axios from 'axios';

const api = axios.create({
    baseURL: 'http://backend.test', // La URL de tu Herd
    withCredentials: true,
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    }
});

export default api;