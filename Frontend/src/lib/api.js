import axios from "axios";

// Vite proxies /api to the KubeCart API Gateway (port 3000).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("kubecart_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";
export default api;
