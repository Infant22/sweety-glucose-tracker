import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  api,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "../utils/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredToken()));
  const [authError, setAuthError] = useState(null);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
    setAuthError(null);
  }, []);

  const checkAuth = useCallback(async () => {
    const storedToken = getStoredToken();
    if (!storedToken) {
      setToken(null);
      setUser(null);
      setIsLoading(false);
      return null;
    }

    setIsLoading(true);
    try {
      const data = await api.get("/api/auth/me", { token: storedToken });
      setToken(storedToken);
      setUser(data.user);
      setAuthError(null);
      return data.user;
    } catch {
      clearStoredToken();
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const storedToken = getStoredToken();
    if (!storedToken) {
      return undefined;
    }

    api
      .get("/api/auth/me", { token: storedToken })
      .then((data) => {
        if (!isMounted) return;
        setToken(storedToken);
        setUser(data.user);
        setAuthError(null);
      })
      .catch(() => {
        if (!isMounted) return;
        clearStoredToken();
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    setAuthError(null);
    try {
      const data = await api.post("/api/auth/register", {
        name,
        email,
        password,
      });
      return data;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setAuthError(null);
    try {
      const data = await api.post("/api/auth/login", {
        email,
        password,
      });
      setStoredToken(data.token);
      setToken(data.token);
      setUser(data.user);
      return data;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    isLoading,
    authError,
    clearAuthError,
    register,
    login,
    logout,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
