import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5001",
  withCredentials: true, // sends the httpOnly cookie automatically on every request
  headers: { "Content-Type": "application/json" },
});

// If the server responds 401 (expired / missing cookie), redirect to login.
// No need to manually manage tokens — the cookie is handled by the browser.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Avoid redirect loop if already on login page
      if (!window.location.pathname.startsWith("/login")) {
        window.location.replace("/login");
      }
    }
    return Promise.reject(error);
  },
);

export default API;
