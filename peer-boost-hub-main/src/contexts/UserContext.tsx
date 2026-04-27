import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiClient } from '../lib/api';

interface User {
  id: string;
  full_name: string;
  email: string;
  total_points: number;
}

interface UserContextType {
  user: User | null;
  loading: boolean;
  refetchProfile: () => Promise<void>;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

interface UserProviderProps {
  children: ReactNode;
}

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refetchProfile = async () => {
    const token = apiClient.getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const userId = apiClient.getCurrentUserId();
      if (!userId) {
        setLoading(false);
        return;
      }

      const profile = await apiClient.getProfile(userId);
      setUser(profile);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    apiClient.clearToken();
    setUser(null);
  };

  useEffect(() => {
    refetchProfile();
  }, []);

  return (
    <UserContext.Provider value={{ user, loading, refetchProfile, logout }}>
      {children}
    </UserContext.Provider>
  );
};
