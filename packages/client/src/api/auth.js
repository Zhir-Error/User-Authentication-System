const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

async function request(path, options = {}) {
  const response = await fetch(API_BASE + path, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    },
    signal: options.signal
  });

  const payload = response.status === 204
    ? null
    : await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      payload?.error?.message || "The request could not be completed."
    );
    error.status = response.status;
    error.code = payload?.error?.code || "REQUEST_FAILED";
    throw error;
  }

  return payload;
}

export const authApi = {
  register(input) {
    return request("/auth/register", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },

  login(input) {
    return request("/auth/login", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },

  logout() {
    return request("/auth/logout", { method: "POST" });
  },

  me(signal) {
    return request("/auth/me", { signal });
  },

  privateAccount(signal) {
    return request("/private/account", { signal });
  }
};
