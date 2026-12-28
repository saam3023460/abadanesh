import { useEffect, useRef, useState, type ReactNode } from "react";
import { getMe, login as apiLogin, type User } from "../api/auth";
import { clearToken, getToken, setToken } from "./tokenStorage";

import { AuthContext } from "./context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [storedToken] = useState(getToken);
  const [loading, setLoading] = useState(Boolean(storedToken));
  const loginAttempt = useRef(0);

  // On page load: if a token is stored, try to restore the session
  useEffect(() => {
    if (!storedToken) return;

    let active = true;
    getMe(storedToken)
      .then((profile) => {
        if (active && getToken() === storedToken) setUser(profile);
      })
      .catch(() => {
        if (active && getToken() === storedToken) clearToken();
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [storedToken]);

  async function login(email: string, password: string) {
    const attempt = ++loginAttempt.current;
    const token = await apiLogin(email, password);
    const profile = await getMe(token);

    if (attempt !== loginAttempt.current) return;
    setToken(token);
    setUser(profile);
  }

  function logout() {
    loginAttempt.current++;
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}