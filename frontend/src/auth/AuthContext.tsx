import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

type AuthContextType = {
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({ token: null, login: async () => {}, logout: () => {} });

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));

  useEffect(() => {
    if (token) localStorage.setItem('token', token); else localStorage.removeItem('token');
    axios.defaults.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
    if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`; else delete axios.defaults.headers.common['Authorization'];
  }, [token]);

  async function login(email: string, password: string) {
    const { data } = await axios.post('/auth/login', { email, password });
    setToken(data.token);
  }
  function logout() { setToken(null); }

  return <AuthContext.Provider value={{ token, login, logout }}>{children}</AuthContext.Provider>;
};

export function useAuth() { return useContext(AuthContext); }
