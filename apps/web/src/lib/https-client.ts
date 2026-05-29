"use client";

import axios, { AxiosError, InternalAxiosRequestConfig, type AxiosInstance, type AxiosRequestConfig } from "axios";
import { authClient } from "./auth-client";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

const API_CONFIG = {
  xsrfCookieName:
    process.env.NEXT_PUBLIC_CSRF_COOKIE_NAME ?? "CSRF-TOKEN-LOCAL",
  xsrfHeaderName: "X-CSRF-Token",
  baseURL: apiUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
} as const;

const apiClient: AxiosInstance = axios.create(API_CONFIG);

let isRefreshing = false;

const { data } = await authClient.token();
let token = data?.token ?? null;


apiClient.interceptors.request.use(async (config) => {
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    const status = error.response?.status;

    if (status !== 401 || !originalRequest) {
      // Handle unauthorized error, e.g., redirect to login page
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      // Prevent infinite retry loop
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // If a token refresh is already in progress, wait for it to complete
      return new Promise((resolve, reject) => {
        const interval = setInterval(() => {
          if (!isRefreshing) {
            clearInterval(interval);
            resolve(apiClient(originalRequest));
          }
        }, 100);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshResult = await authClient.token();

      token = refreshResult.data?.token ?? null;

      if (refreshResult.error) {
        throw new Error("Token refresh failed");
      }

      token = refreshResult.data?.token;

      if (!token) {
        throw new Error("No token returned from refresh");
      }

      // Update the original request with the new token and retry it
      originalRequest.headers.Authorization = `Bearer ${token}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      // Handle token refresh failure, e.g., redirect to login page
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

async function request<T>(
  method: "get" | "post" | "put" | "patch" | "delete",
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res = await apiClient.request<T>({
      method,
      url,
      data: body,
      ...config,
      // headers: {
      //   ...(token ? { Authorization: `Bearer ${token}` } : {}),
      //   ...config?.headers,
      // },
    });

    return res.data;
}

export const get = async <T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> => request<T>("get", url, undefined, config);

export const post = async <T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> => request<T>("post", url, body, config);

export const put = async <T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> => request<T>("put", url, body, config);

export const patch = async <T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> => request<T>("patch", url, body, config);

export const del = async <T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> => request<T>("delete", url, undefined, config);

export default apiClient;
