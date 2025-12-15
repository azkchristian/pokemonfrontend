import { createContext } from 'react';

export interface AuthContextValue {
  trainerId: number | null;
  login: (login: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
