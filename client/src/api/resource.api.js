import apiRequest from "./api.js";
export const resourceApi = (path) => ({
  list: token => apiRequest(path, "GET", null, token),
  read: (id, token) => apiRequest(`${path}/${id}`, "GET", null, token),
  create: (data, token) => apiRequest(path, "POST", data, token),
  update: (id, data, token) => apiRequest(`${path}/${id}`, "PUT", data, token),
  remove: (id, token) => apiRequest(`${path}/${id}`, "DELETE", null, token),
  publicList: () => apiRequest(`${path}/public`)
});
