import axios from "axios";

import { API_PREFIX } from "@/constants/app.constants";

const serverUrl = (
  import.meta.env.VITE_SERVER_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export const serverApi = axios.create({
  baseURL: serverUrl,
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const api = axios.create({
  baseURL: `${serverUrl}${API_PREFIX}`,
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
  },
});
