import axios from "axios";
import { getSession } from "next-auth/react";

declare module "axios" {
    interface AxiosRequestConfig {
        expectedUserId?: string;
    }
}

const axiosClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

axiosClient.interceptors.request.use(
    async (config) => {
        try {
            const session = await getSession();

            if ("expectedUserId" in config && (!session?.access_token || session.error || session.user?.id !== config.expectedUserId)) {
                return Promise.reject(new Error("Phiên đăng nhập đã thay đổi"));
            }

            if (session?.error === "RefreshTokenError") {
                return config;
            }

            const token = session?.access_token;

            if (token) {
                config.headers.Authorization =
                    `Bearer ${token}`;
            }
        } catch (error) {
            if("expectedUserId" in config){
                throw error;
            }
            console.error(
                "Không thể lấy session:",
                error,
            );
        }

        return config;
    },
);

axiosClient.interceptors.response.use(
    (response) => response.data,
    (error) => Promise.reject(error?.response?.data || error)
);

export default axiosClient;