import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load auth state from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('closr_token');
    const savedUser = localStorage.getItem('closr_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        // Safe parsing to prevent application crash on poisoned localStorage
        setUser(JSON.parse(savedUser));
      } catch (err) {
        localStorage.removeItem('closr_token');
        localStorage.removeItem('closr_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/users/login', { email, password });
    const { user: userData, token: newToken } = res.data;
    setUser(userData);
    setToken(newToken);
    localStorage.setItem('closr_token', newToken);
    localStorage.setItem('closr_user', JSON.stringify(userData));
    return userData;
  };

  const register = async (username, email, password) => {
    const res = await api.post('/users/register', { username, email, password });
    const { user: userData, token: newToken } = res.data;
    setUser(userData);
    setToken(newToken);
    localStorage.setItem('closr_token', newToken);
    localStorage.setItem('closr_user', JSON.stringify(userData));
    return userData;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('closr_token');
    localStorage.removeItem('closr_user');
  };

  const refreshProfile = async () => {
    try {
      const res = await api.get('/users/profile');
      setUser(res.data);
      localStorage.setItem('closr_user', JSON.stringify(res.data));
      return res.data;
    } catch {
      return null;
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshProfile, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
