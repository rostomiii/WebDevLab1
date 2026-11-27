import apiRequest from "./api.js";

// Sign In
const signin = (user) => {
  return apiRequest("/api/auth/signin", "POST", user);
};

// Sign Out
const signout = () => {
  return apiRequest("/api/auth/signout", "GET");
};

export default {
  signin,
  signout,
  me: token => apiRequest("/api/auth/me", "GET", null, token)
};
