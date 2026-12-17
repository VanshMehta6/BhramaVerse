import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { get, post, put, errorMessage } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on page load (HttpOnly cookie is sent automatically).
  useEffect(() => {
    get('/auth/me').then(({ data }) => setUser(data.user)).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const data = await post('/auth/login', { email, password });
      setUser(data.user);
      toast.success('Welcome back to BrahmaVerse!');
      return true;
    } catch (e) { toast.error(errorMessage(e, 'Login failed')); return false; }
  }, []);

  const register = useCallback(async (name, email, password) => {
    try {
      const data = await post('/auth/register', { name, email, password });
      toast.success(data.message || 'Account created. Check your email to verify your account.');
      return data;
    } catch (e) { toast.error(errorMessage(e, 'Registration failed')); return null; }
  }, []);

  const logout = useCallback(async () => {
    try { await post('/auth/logout'); } catch (e) { /* clear local state regardless */ }
    setUser(null);
    toast.success('Logged out');
  }, []);

  const updateProfile = useCallback(async (fields) => {
    const data = await put('/auth/me', fields);
    setUser(data.user);
    return data.user;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
