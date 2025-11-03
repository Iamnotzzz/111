import axios from "axios";
import { useAuthStore } from "./token";

const api = axios.create({
    baseURL: "/api"
})

api.interceptors.request.use(
    async (config) => {
        const authStore = useAuthStore();
        config.headers.Authorization = `Bearer ${authStore.token}`;
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
)

export default api;