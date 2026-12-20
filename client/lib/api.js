export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://bunyera-express.onrender.com/api"
).replace(/\/+$/, "");

export function getAuthToken() {
  if (typeof window === "undefined") return null;

  try {
    return localStorage.getItem("bunyera_token");
  } catch {
    return null;
  }
}

export async function apiFetch(endpoint, options = {}) {
  const token = getAuthToken();

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `API error: ${res.status}`);
  }

  return data;
}
