
import authApi from "./auth.api.js";

const auth = {

  // Check if a user is signed in
  isAuthenticated() {
    try {
      const jwt = sessionStorage.getItem("jwt");

      return jwt ? JSON.parse(jwt) : false;

    } catch {
      return false;
    }
  },

  // Store JWT and user information
  authenticate(jwt) {
    sessionStorage.setItem("jwt", JSON.stringify(jwt));
  },

  // Check if the signed-in user is an Admin
  isAdmin() {
    const jwt = this.isAuthenticated();

    return jwt?.user?.role === "admin";
  },

  // Sign Out
  async clearJWT() {
    try {
      await authApi.signout();
    } finally {
      sessionStorage.removeItem("jwt");
    }
  }

};

export default auth;
