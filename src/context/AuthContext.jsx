import { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('shop_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (credentials) => {
    const result = await authService.login(credentials);
    localStorage.setItem('auth_token', result.token);
    localStorage.setItem('shop_user', JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  };

  const updateProfile = async (profile, shopProfile) => {
    const result = await authService.updateProfile(profile, shopProfile);
    const updatedUser = result.user || result;
    localStorage.setItem('shop_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    return {
      user: updatedUser,
      shopProfile: result.shopProfile || shopProfile,
    };
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('shop_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
