import { createContext, useContext } from 'react';

export type UserRole = 'admin' | 'driver' | 'customer' | null;

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  avatar?: string;
  licenseNumber?: string;
  vehicleType?: string;
  rating?: number;
}

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthContext provider');
  }
  return context;
};
