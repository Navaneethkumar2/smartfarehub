const TOKEN_KEY = "sfh_token";
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

async function request(method, path, body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error("Cannot reach the server. Make sure the backend is running.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Request failed");
    err.status = res.status;
    throw err;
  }
  return data;
}

// Uploads one image file (admin only); resolves to the public URL, e.g. "/uploads/abc.jpg".
async function upload(file) {
  if (!file) throw new Error("Choose an image file to upload.");
  if (!/^image\/(jpeg|png|gif|webp)$/.test(file.type)) throw new Error("Only JPG, PNG, GIF or WebP images are allowed.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Image is too large (max 8 MB).");
  let res;
  try {
    res = await fetch("/api/admin/upload", { method: "POST", headers: { "Content-Type": file.type, Authorization: `Bearer ${getToken()}` }, body: file });
  } catch { throw new Error("Cannot reach the server. Make sure the backend is running."); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return data.url;
}

export const api = {
  upload,
  get: (p) => request("GET", p),
  post: (p, b) => request("POST", p, b || {}),
  put: (p, b) => request("PUT", p, b || {}),
  del: (p) => request("DELETE", p),
};
