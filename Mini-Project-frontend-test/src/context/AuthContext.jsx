import React, { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('kinetiq_token');
    if (!token) {
      authService.clearSession();
      setUser(null);
      return null;
    }

    try {
      const meResponse = await authService.getMe();
      if (meResponse?.user) {
        setUser(meResponse.user);
        return meResponse.user;
      }
    } catch (error) {
      if (error.response?.status === 401) {
        authService.clearSession();
        setUser(null);
        return null;
      }
    }

    const profileResponse = await authService.getProfile();
    if (profileResponse?.user) {
      setUser(profileResponse.user);
      return profileResponse.user;
    }
    return null;
  }, []);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const token = localStorage.getItem('kinetiq_token');
      const storedUser = localStorage.getItem('kinetiq_user');

      if (!token) {
        authService.clearSession();
        if (active) setLoading(false);
        return;
      }

      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          if (parsedUser && parsedUser.id && active) {
            setUser(parsedUser);
            setLoading(false);
          } else {
            localStorage.removeItem('kinetiq_user');
          }
        } catch {
          localStorage.removeItem('kinetiq_user');
        }
      }

      try {
        const fresh = await authService.getMe();
        if (active && fresh?.user) setUser(fresh.user);
      } catch (error) {
        if (error.response?.status === 401) {
          authService.clearSession();
          if (active) setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const handleUnauthorized = () => {
      if (active) {
        authService.clearSession();
        setUser(null);
      }
    };

    window.addEventListener('kinetiq:unauthorized', handleUnauthorized);
    restoreSession();

    return () => {
      active = false;
      window.removeEventListener('kinetiq:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (credentials) => {
    const response = await authService.login(credentials);
    setUser(response.user);
    return response;
  };

  const register = async (userData) => {
    await authService.register(userData);
    const loginPayload = {
      email: userData.email,
      password: userData.password,
      loginAs: userData.role === 'admin' ? 'admin' : 'user',
    };
    const response = await authService.login(loginPayload);
    setUser(response.user);
    return response;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  };

  const updateUserProfile = async (data) => {
    const response = await authService.updateProfile(data);
    setUser(response.user);
    return response;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshUser,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
