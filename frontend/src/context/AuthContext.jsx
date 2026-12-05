import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('foodiego_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('foodiego_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('foodiego_token');
      if (savedToken) {
        if (savedToken.startsWith('mock-')) {
          const savedUser = localStorage.getItem('foodiego_user');
          if (savedUser) {
            try {
              const parsed = JSON.parse(savedUser);
              setUser(parsed);
            } catch (e) {
              logout();
            }
          }
        } else {
          try {
            const res = await api.get('/auth/me');
            setUser(res.data);
            localStorage.setItem('foodiego_user', JSON.stringify(res.data));
          } catch (err) {
            console.error("Session initialization failed:", err);
            const savedUser = localStorage.getItem('foodiego_user');
            if (savedUser) {
              try {
                const parsed = JSON.parse(savedUser);
                setUser(parsed);
              } catch (e) {
                logout();
              }
            } else {
              logout();
            }
          }
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const normalizedEmail = email?.trim().toLowerCase();
    try {
      const res = await api.post('/auth/login', { email: normalizedEmail, password });
      const { token: jwtToken, ...userData } = res.data;

      setToken(jwtToken);
      setUser(userData);
      localStorage.setItem('foodiego_token', jwtToken);
      localStorage.setItem('foodiego_user', JSON.stringify(userData));

      return userData;
    } catch (err) {
      // If the backend actively responded (e.g. 403 Account Pending Approval, 403 Account Rejected, 401 Bad Credentials)
      // rethrow the error so the UI handles approval/rejection/bad credentials properly!
      if (err.response) {
        throw err;
      }

      // Offline fallback ONLY when backend server is completely unreachable
      const savedAccountsStr = localStorage.getItem('foodiego_registered_users');
      if (savedAccountsStr) {
        try {
          const accounts = JSON.parse(savedAccountsStr);
          const found = accounts.find((a) => a.email === normalizedEmail && a.password === password);
          if (found) {
            const { password: _, ...userData } = found;
            const mockToken = 'mock-token-' + Date.now();
            setToken(mockToken);
            setUser(userData);
            localStorage.setItem('foodiego_token', mockToken);
            localStorage.setItem('foodiego_user', JSON.stringify(userData));
            return userData;
          }
        } catch (e) {}
      }
      throw err;
    }
  };

  const register = async (userData) => {
    const normalizedEmail = userData.email?.trim().toLowerCase();

    // In backend, if userRepository.count() == 0, it automatically assigns ROLE_ADMIN.
    const payload = {
      ...userData,
      email: normalizedEmail,
      role: userData.role || 'ROLE_CUSTOMER'
    };

    try {
      const res = await api.post('/auth/register', payload);

      // Save to local accounts upon successful registration for offline resilience
      try {
        const savedAccountsStr = localStorage.getItem('foodiego_registered_users');
        let accounts = savedAccountsStr ? JSON.parse(savedAccountsStr) : [];
        const isFirst = accounts.length === 0;
        accounts.push({
          id: 'usr-' + Date.now(),
          name: userData.name,
          email: normalizedEmail,
          password: userData.password,
          role: isFirst ? 'ROLE_ADMIN' : (userData.role || 'ROLE_CUSTOMER'),
          status: 'ACTIVE',
          phone: userData.phone || ''
        });
        localStorage.setItem('foodiego_registered_users', JSON.stringify(accounts));
      } catch (e) {}

      return res.data;
    } catch (err) {
      if (err.response) {
        // Backend actively returned an error (e.g. Email is already registered)
        throw err;
      }

      // Offline fallback: if backend is unreachable
      try {
        const savedAccountsStr = localStorage.getItem('foodiego_registered_users');
        let accounts = savedAccountsStr ? JSON.parse(savedAccountsStr) : [];
        const isFirst = accounts.length === 0;
        const offlineRole = isFirst ? 'ROLE_ADMIN' : (userData.role || 'ROLE_CUSTOMER');
        const offlineUser = {
          id: 'mock-usr-' + Date.now(),
          name: userData.name,
          email: normalizedEmail,
          password: userData.password,
          role: offlineRole,
          status: 'ACTIVE',
          phone: userData.phone || ''
        };
        accounts.push(offlineUser);
        localStorage.setItem('foodiego_registered_users', JSON.stringify(accounts));
        return offlineUser;
      } catch (e) {}

      throw err;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('foodiego_token');
    localStorage.removeItem('foodiego_user');
  };

  const refreshProfile = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
      localStorage.setItem('foodiego_user', JSON.stringify(res.data));
    } catch (err) {
      console.error("Failed to refresh user profile:", err);
    }
  };

  const updateUser = (updatedUser) => {
    setUser((prev) => {
      const merged = { ...(prev || {}), ...updatedUser };
      localStorage.setItem('foodiego_user', JSON.stringify(merged));
      return merged;
    });
    if (updatedUser?.token) {
      setToken(updatedUser.token);
      localStorage.setItem('foodiego_token', updatedUser.token);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshProfile, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
