"use server";

import axios, { type AxiosInstance, type AxiosRequestConfig } from "axios";
import { auth } from "./auth";
import { headers } from "next/headers";

const apiUrl = process.env.BACKEND_API_URL ?? "http://localhost:8080";

const apiClient: AxiosInstance = axios.create({
  xsrfCookieName: process.env.CSRF_COOKIE_NAME ?? "CSRF-TOKEN-LOCAL",
  xsrfHeaderName: "X-CSRF-Token",
  baseURL: apiUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default apiClient;

async function request<T>(
  method: "get" | "post" | "put" | "patch" | "delete",
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  try {
    const sessionRes = await auth.api.getSession({
      headers: await headers(),
      returnHeaders: true,
    })

    const token = sessionRes.headers.get("set-auth-jwt")

    if (!token) {
      throw new Error("Unauthorized")
    }

    const res = await apiClient.request<T>({
      method,
      url,
      data: body,
      ...config,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...config?.headers,
      },
    });

    return res.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const message =
        typeof error.response?.data === "string"
          ? error.response.data
          : (error.response?.statusText ?? error.message);

      throw new Error(
        `Request failed${status ? ` ${status}` : ""}: ${message}`,
      );
    }

    if (error instanceof Error) {
      throw error;
    }

    throw new Error(String(error));
  }
}

export const get = async <T = unknown>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> => request<T>("get", url, undefined, config);

export const post = async <T = unknown, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> => request<T>("post", url, body, config);

export const put = async <T = unknown, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> => request<T>("put", url, body, config);

export const patch = async <T = unknown, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> => request<T>("patch", url, body, config);

export const del = async <T = unknown>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> => request<T>("delete", url, undefined, config);
