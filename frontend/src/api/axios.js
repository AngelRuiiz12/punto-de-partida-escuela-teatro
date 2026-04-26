import axios from 'axios';

const api = axios.create({
    baseURL: 'http://backend.test/api', // La URL de tu Herd
    withCredentials: true,
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    }
});

export default api;