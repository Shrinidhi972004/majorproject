import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '@/lib/api';

interface Admin {
  id: string;
  email: string;
}

interface AdminContextType {
  admin: Admin | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
};

interface AdminProviderProps {
  children: ReactNode;
}

export const AdminProvider = ({ children }: AdminProviderProps) => {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('adminToken'));
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('adminToken');
      if (storedToken) {
        // Token exists, but we don't have a verify endpoint for admin
        // For now, just set admin from token (in production, verify with backend)
        try {
          // You could add an admin verify endpoint if needed
          setAdmin({ id: 'admin', email: 'admin@pixelperfect.com' });
        } catch (error) {
          console.error('Admin token verification failed:', error);
          localStorage.removeItem('adminToken');
          setToken(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await adminApi.login(email, password);
      localStorage.setItem('adminToken', response.token);
      setToken(response.token);
      setAdmin(response.admin);
      navigate('/admin/dashboard');
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    setToken(null);
    setAdmin(null);
    navigate('/admin/login');
  };

  const value: AdminContextType = {
    admin,
    token,
    loading,
    login,
    logout,
    isAuthenticated: !!token && !!admin,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};

