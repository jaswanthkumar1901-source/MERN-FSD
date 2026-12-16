import api from "./axiosClient";
export const login = (body) => api.post("/auth/login", body, { guest: true });
export const register = (body) =>
  api.post("/auth/register", body, { guest: true });
export const profile = (guest = false) => api.get("/auth/me", { guest });
export const logout = () => api.post("/auth/logout", {}, { guest: true });
