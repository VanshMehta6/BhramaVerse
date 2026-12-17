import React from 'react';
export const useAuth = () => ({ user: globalThis.__user === undefined ? { id: 'u1', name: 'Test User', email: 't@example.com', role: 'admin', bio: '', interests: ['cosmic'], preferences: { meditationMinutes: 10, personalization: true }, createdAt: '2026-01-01T00:00:00Z' } : globalThis.__user, loading: false, login: async () => true, register: async () => true, logout: async () => {}, updateProfile: async () => {} });
export const AuthProvider = ({ children }) => children;
export default AuthProvider;
