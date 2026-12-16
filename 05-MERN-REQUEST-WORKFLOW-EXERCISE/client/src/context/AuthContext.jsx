import { createContext, useState, useEffect, useContext } from "react";
import api from "../api/axiosClient";
import { profile } from "../api/authApi";
import { failure } from "../utils/validators";
const Session = createContext(null);
export const useAuth = () => useContext(Session);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined);
  const [notice, setNotice] = useState(null);
  useEffect(() => {
    let active = true;
    const key = api.interceptors.response.use(
      (r) => r,
      (e) => {
        if (e.response?.status === 401 && !e.config?.guest) {
          setNotice({
            error: true,
            message: "Session expired. Please log in again.",
          });
          setUser(null);
        }
        return Promise.reject(e);
      },
    );
    profile(true)
      .then((r) => {
        if (active) setUser(r.data.data);
      })
      .catch((e) => {
        if (!active) return;
        if (e.response?.status !== 401) setNotice(failure(e));
        setUser(null);
      });
    return () => {
      active = false;
      api.interceptors.response.eject(key);
    };
  }, []);
  return (
    <Session.Provider value={{ user, setUser, notice, setNotice }}>
      {children}
    </Session.Provider>
  );
}
