import { Platform } from "react-native";

const fallbackBaseUrl = Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000";

function normalizeBaseUrl(value: string) {
  return value.replace(/\/$/, "");
}

export const API_BASE_URL = normalizeBaseUrl(process.env.EXPO_PUBLIC_API_URL ?? fallbackBaseUrl);

export function buildApiUrl(path: string) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}