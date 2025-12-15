import { useState, type ReactNode } from 'react';
import api from '../api/api';
import { AuthContext } from './authContext';

interface AuthProviderProps {
  children: ReactNode;
}

interface LoginResponse {
  accessToken: string;
  trainerId: number;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [trainerId, setTrainerId] = useState<number | null>(
    Number(localStorage.getItem('trainerId')) || null
  );

  const login = async (login: string, password: string) => {
    const res = await api.post<LoginResponse>('/login', { login, password });
    localStorage.setItem('accessToken', res.data.accessToken);
    localStorage.setItem('trainerId', String(res.data.trainerId));
    setTrainerId(res.data.trainerId);
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('trainerId');
    setTrainerId(null);
  };

  return (
    <AuthContext.Provider value={{ trainerId, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
