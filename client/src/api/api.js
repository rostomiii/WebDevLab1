const apiRequest = async (url, method = "GET", data = null, token = null) => {
  const headers = { Accept: "application/json" };
  if (data !== null) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(url, { method, headers, ...(data !== null ? { body: JSON.stringify(data) } : {}) });
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null) {
    const error = new Error(result?.error || `API request failed (${response.status}). Check the backend connection.`);
    error.status = response.status;
    throw error;
  }
  return result;
};
export default apiRequest;
