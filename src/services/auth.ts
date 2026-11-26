import { api } from "./api";

export async function register(name: string, email: string, password: string) {
  const response = await api.post("/api/auth/register", { name, email, password });
  return response.data;
}

export async function login(email: string, password: string) {
  const response = await api.post("/api/auth/login", { email, password });
  localStorage.setItem("repomind_token", response.data.access_token);
  return response.data;
}

export function logout() {
  localStorage.removeItem("repomind_token");
}

export async function getMe() {
  const response = await api.get("/api/auth/me");
  return response.data;
}
