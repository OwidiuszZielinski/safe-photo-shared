import axios, {
    type AxiosInstance,
    type AxiosRequestConfig,
} from 'axios';
import { keycloak } from "@/utils/keycloak";

export const AXIOS_INSTANCE: AxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
});

AXIOS_INSTANCE.interceptors.request.use(
    async (config) => {
        if (keycloak.authenticated) {
            try {
                const minValiditySeconds = 70
                await keycloak.updateToken(minValiditySeconds)

                const token = keycloak.token

                if (token) {
                    config.headers = config.headers || {};
                    config.headers.Authorization = `Bearer ${token}`;
                }

            } catch (error) {
                keycloak.logout()
                return Promise.reject(new axios.Cancel('Request cancelled due to failed token refresh.'))
            }
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const customInstance = <T>(
    config: AxiosRequestConfig,
    options?: AxiosRequestConfig,
): Promise<T> => {
    return AXIOS_INSTANCE({
        ...config,
        ...options,
    }).then((res) => res.data);
};
