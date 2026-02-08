'use client';

import { createContext, useContext, ReactNode, useEffect, useState } from 'react';
import { authClient } from '@/lib/better-auth-client';
import { useQuery } from '@tanstack/react-query';

interface AuthContextType {
  user: any;
  login: (email: string, password: string) => Promise<any>;
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<any>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);

  // Get session data
  const { data: session, isLoading, refetch } = useQuery({
    queryKey: ['session'],
    queryFn: async () => {
      try {
        const sessionData = await authClient.getSession();
        return sessionData;
      } catch (error) {
        return null;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Set the user ID in localStorage when session is available
  useEffect(() => {
    if (session?.user?.id) {
      localStorage.setItem('user_id', session.user.id);
    } else {
      localStorage.removeItem('user_id');
    }
    setLoading(isLoading);
  }, [session, isLoading]);

  const login = async (email: string, password: string) => {
    try {
      const result = await authClient.signIn.email({
        email,
        password,
        callbackURL: '/dashboard',
      });
      
      if (result.error) {
        throw new Error(result.error.message || 'Login failed');
      }
      
      // Refetch session after login
      await refetch();
      return result;
    } catch (error: any) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const register = async (email: string, password: string, firstName: string, lastName: string) => {
    try {
      const result = await authClient.signUp.email({
        email,
        password,
        firstName,
        lastName,
      });

      if (result.error) {
        throw new Error(result.error.message || 'Registration failed');
      }

      // Refetch session after registration
      await refetch();
      return result;
    } catch (error: any) {
      console.error('Registration failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authClient.signOut();
      localStorage.removeItem('user_id');
      // Refetch session after logout
      await refetch();
    } catch (error: any) {
      console.error('Logout failed:', error);
      throw error;
    }
  };

  const value = {
    user: session?.user || null,
    login,
    register,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}