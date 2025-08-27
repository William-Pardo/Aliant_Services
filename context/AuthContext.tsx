import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // En el arranque, comprueba si hay un usuario simulado en localStorage para mantener la sesión
    try {
      const storedUser = localStorage.getItem('mockUser');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Fallo al parsear el usuario desde localStorage", error);
      localStorage.removeItem('mockUser');
    } finally {
        setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    // Simula una llamada de red y un inicio de sesión exitoso
    setLoading(true);
    return new Promise((resolve) => {
      setTimeout(() => {
        const role = email.toLowerCase() === 'admin@example.com' ? 'admin' : 'consultant';
        const displayName = role === 'admin' ? 'Admin User' : 'Consultant User';

        const mockUser: User = {
          uid: `mock-user-uid-${role}`,
          email: email,
          displayName: displayName,
          role: role,
        };
        // Guarda el usuario simulado en localStorage para persistir la sesión
        localStorage.setItem('mockUser', JSON.stringify(mockUser));
        setUser(mockUser);
        setLoading(false);
        resolve();
      }, 800);
    });
  };

  const logout = async (): Promise<void> => {
     // Limpia el usuario simulado del estado y localStorage
    localStorage.removeItem('mockUser');
    setUser(null);
  };

  const value = { user, loading, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
