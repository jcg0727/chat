import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { authAPI, setAuthToken } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, nickname: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      authAPI.getMe()
        .then(({ user }) => {
          setUser(user);
          setLoading(false);
        })
        .catch((error) => {
          console.error('사용자 정보 조회 실패:', error);
          setAuthToken(null);
          setUser(null);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { token, user } = await authAPI.login(email, password);
      console.log('로그인 성공 - 토큰 받음:', token ? token.substring(0, 20) + '...' : '없음');
      setAuthToken(token);
      console.log('토큰 저장 후 확인:', localStorage.getItem('token') ? '저장됨' : '저장 안됨');
      setUser(user);
    } catch (error) {
      console.error('로그인 실패:', error);
      setAuthToken(null);
      setUser(null);
      throw error;
    }
  };

  const register = async (username: string, email: string, password: string, nickname: string) => {
    try {
      const { token, user } = await authAPI.register(username, email, password, nickname);
      setAuthToken(token);
      setUser(user);
    } catch (error) {
      setAuthToken(null);
      setUser(null);
      throw error;
    }
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

