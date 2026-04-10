import api from "./client";

// OAuth2 form-urlencoded, not JSON
export const loginRequest = (username, password) =>
  api.post(
    "/auth/login",
    new URLSearchParams({ username, password }),
    { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
  );
