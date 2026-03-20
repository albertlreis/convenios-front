import axios from "axios";
import { api } from "@/api/http";
import type { User } from "@/api/types";

function csrfCookieUrl() {
  const baseUrl = api.defaults.baseURL || "/api/v1";

  if (baseUrl.startsWith("http")) {
    return new URL("/sanctum/csrf-cookie", baseUrl).toString();
  }

  return "/sanctum/csrf-cookie";
}

export async function ensureCsrfCookie() {
  await axios.get(csrfCookieUrl(), {
    withCredentials: true,
    headers: {
      "X-Requested-With": "XMLHttpRequest"
    }
  });
}

export async function login(payload: { email: string; password: string }) {
  await ensureCsrfCookie();
  const response = await api.post("auth/login", payload);
  const data = response.data as { data?: { user?: User } };
  return data.data?.user as User;
}

export async function logout() {
  await api.post("auth/logout");
}

export async function fetchCurrentUser() {
  const response = await api.get("auth/me");
  const data = response.data as { data?: { user?: User } };
  return data.data?.user as User;
}

export async function changePassword(payload: {
  current_password: string;
  password: string;
  password_confirmation: string;
}) {
  const response = await api.post("auth/change-password", payload);
  const data = response.data as { data?: { user?: User } };
  return data.data?.user as User;
}
