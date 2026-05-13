export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://api.cropwise.garden";
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_BASE_URL;

export const REST_BASE = `${API_BASE_URL}/api`;
export const SOCKET_PATH = "/socket.io";
