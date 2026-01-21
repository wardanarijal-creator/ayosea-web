import React, { createContext, useContext, useState, useEffect, PropsWithChildren } from 'react';
import { User } from '../types';
import { api } from '../lib/api';

interface AuthContextType {
  currentUser: User | null;
  users: User[]; // Deprecated but kept for type safety
  login: (email: string, password: string) => Promise<boolean>;
  register: (user: User) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Check session on load via EC2 API
    const checkSession = async () => {
      const token = localStorage.getItem('ayosea_token');
      if (token) {
        try {
          const userData = await api.get('/auth/me');
          setCurrentUser(userData);
        } catch (error) {
          // If network error or 401, clear token
          console.warn("Session check failed or expired (Offline Mode possible). Logging out.");
          localStorage.removeItem('ayosea_token');
          setCurrentUser(null);
        }
      }
    };

    checkSession();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await api.post('/auth/login', { email, password });
      
      if (response.token && response.user) {
        localStorage.setItem('ayosea_token', response.token);
        setCurrentUser(response.user);
        return true;
      }
      return false;
    } catch (error) {
      console.warn("Login API failed, attempting offline mock login for demo.");
      
      // Fallback Mock Login for Demo
      if (email === 'admin@ayosea.com' && password === 'admin') {
         const mockAdmin: User = { id: 'admin', name: 'Admin Ayosea', email, role: 'super_admin' };
         setCurrentUser(mockAdmin);
         localStorage.setItem('ayosea_token', 'mock-token-admin');
         return true;
      }
      if (password === '123') { // Universal mock password for demo
         const mockUser: User = { 
            id: `u-${Date.now()}`, 
            name: email.split('@')[0], 
            email, 
            role: email.includes('seller') ? 'seller' : 'viewer' 
         };
         setCurrentUser(mockUser);
         localStorage.setItem('ayosea_token', 'mock-token-user');
         return true;
      }

      console.error("Login error:", error);
      return false;
    }
  };

  const register = async (newUser: User): Promise<boolean> => {
    try {
      const response = await api.post('/auth/register', {
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role
      });

      if (response.token && response.user) {
        localStorage.setItem('ayosea_token', response.token);
        setCurrentUser(response.user);
        return true;
      }
      return false;
    } catch (error) {
      console.warn("Registration API failed, performing offline mock registration.");
      // Fallback Mock Register
      setCurrentUser(newUser);
      localStorage.setItem('ayosea_token', 'mock-token-new');
      return true;
    }
  };

  const logout = () => {
    localStorage.removeItem('ayosea_token');
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ 
      currentUser, 
      users: [], 
      login, 
      register, 
      logout,
      isAuthenticated: !!currentUser 
    }}>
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