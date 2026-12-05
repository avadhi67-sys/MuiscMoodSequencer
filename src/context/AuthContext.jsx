import { createContext, useContext, useState, useCallback } from 'react';
import { loginApi, registerApi, logoutApi } from '../utils/api';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw =
      sessionStorage.getItem('sonicflow_user') ||
      localStorage.getItem('sonicflow_user');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function readStoredToken() {
  return (
    sessionStorage.getItem('sonicflow_jwt') ||
    localStorage.getItem('sonicflow_jwt') ||
    ''
  );
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser());
  const [token, setToken] = useState(() => readStoredToken());
  const [justAuthenticated, setJustAuthenticated] = useState(() => {
    const flag = sessionStorage.getItem('sonicflow_just_authenticated');
    if (flag) {
      sessionStorage.removeItem('sonicflow_just_authenticated');
      return true;
    }
    return false;
  });

  const persistSession = useCallback((jwt, userObj) => {
    sessionStorage.setItem('sonicflow_jwt', jwt);
    sessionStorage.setItem('sonicflow_user', JSON.stringify(userObj));
    localStorage.setItem('sonicflow_jwt', jwt);
    localStorage.setItem('sonicflow_user', JSON.stringify(userObj));
    sessionStorage.setItem('sonicflow_just_authenticated', 'true');
    setToken(jwt);
    setUser(userObj);
    setJustAuthenticated(true);
  }, []);

  const login = useCallback(
    async (email, password) => {
      const data = await loginApi(email, password);
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const data = await registerApi(payload);
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    await logoutApi();
    sessionStorage.removeItem('sonicflow_jwt');
    sessionStorage.removeItem('sonicflow_user');
    localStorage.removeItem('sonicflow_jwt');
    localStorage.removeItem('sonicflow_user');
    localStorage.removeItem('sonicflow_current_user');
    setToken('');
    setUser(null);
  }, []);

  const clearJustAuthenticated = useCallback(() => {
    setJustAuthenticated(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user),
        isAdmin: Boolean(user && user.role === 'admin'),
        justAuthenticated,
        clearJustAuthenticated,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
