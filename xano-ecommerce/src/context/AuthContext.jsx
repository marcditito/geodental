import React, { createContext, useState, useContext, useEffect } from 'react';
import apiService from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = apiService.getCurrentUser();
      if (storedUser) {
        setUser(storedUser);
      }
    } catch (error) {
      console.error('Error loading user:', error);
      apiService.logout();
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const response = await apiService.login(email, password);
      console.log('Login response in AuthContext:', response); 
      setUser(response);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.message || 'Error al iniciar sesión' 
      };
    }
  };

  const register = async (userData) => {
    try {
      await apiService.register(userData);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.message || 'Error al registrarse' 
      };
    }
  };

  const logout = () => {
    apiService.logout();
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  // Verificar si el usuario es admin - múltiples formas
  const checkIsAdmin = () => {
    if (!user) return false;
    
    console.log('Checking admin status for user:', user); // Debug
    
    // Diferentes formas en que Xano puede devolver el rol
    const isAdminCheck = 
      user.role === 'admin' || 
      user.role === 'Admin' ||
      user.is_admin === true || 
      user.is_admin === 1 ||
      user.admin === true ||
      user.admin === 1 ||
      user.Role === 'admin' ||
      user.Role === 'Admin';
    
    console.log('Is admin result:', isAdminCheck); 
    
    return isAdminCheck;
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: checkIsAdmin(),
    login,
    register,
    logout,
    updateUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};