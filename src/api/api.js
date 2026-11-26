// All communication with the CredVault backend lives in this one file.
const BASE_URL = (import.meta.env?.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status = 0, errors = null) {
    super(message);
    this.status = status; // 0 means the server could not be reached
    this.errors = errors; // per-field messages when the server rejects the input (400)
  }
}

async function request(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(BASE_URL + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError("Cannot reach the server. Make sure the backend is running.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.message || "Something went wrong. Please try again.", res.status, data.errors || null);
  }
  return data;
}

const enc = encodeURIComponent;

export const api = {
  // public
  submitApplication: (form) => request("/api/applications", { method: "POST", body: form }),
  trackApplication: (id) => request(`/api/applications/track/${enc(id.trim())}`),
  verifyCertificate: (id) => request(`/api/certificates/verify/${enc(id.trim())}`),

  // admin
  login: (username, password) => request("/api/admin/login", { method: "POST", body: { username, password } }),
  listApplications: (token) => request("/api/admin/applications", { token }),
  approveApplication: (id, token) => request(`/api/admin/applications/${enc(id)}/approve`, { method: "PATCH", token }),
  rejectApplication: (id, token, reason) =>
    request(`/api/admin/applications/${enc(id)}/reject`, { method: "PATCH", token, body: reason ? { reason } : undefined }),
  listCertificates: (token) => request("/api/admin/certificates", { token }),
  revokeCertificate: (id, token) => request(`/api/admin/certificates/${enc(id)}/revoke`, { method: "PATCH", token }),
};
