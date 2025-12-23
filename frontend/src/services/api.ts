import axios from 'axios';
import { User, UserWithFriendStatus, ChatRoom, Message, FriendRequest } from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터: 모든 요청에 토큰 추가
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      if (!config.headers) {
        config.headers = {} as any;
      }
      config.headers['Authorization'] = `Bearer ${token}`;
      console.log('API 요청 - 토큰 포함됨:', config.url, '토큰:', token.substring(0, 20) + '...');
    } else {
      console.warn('API 요청 - 토큰 없음:', config.url);
      console.warn('localStorage 확인:', localStorage.getItem('token') ? '있음' : '없음');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 응답 인터셉터: 401 오류 처리 (토큰은 삭제하지 않음 - 로그인 페이지에서만 삭제)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 오류는 그대로 전달 (토큰 삭제는 하지 않음)
    // 각 컴포넌트에서 필요시 처리
    return Promise.reject(error);
  }
);

// 토큰 관리
export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem('token', token);
    console.log('토큰 저장됨:', token.substring(0, 20) + '...');
  } else {
    localStorage.removeItem('token');
    console.log('토큰 제거됨');
  }
};

// 인증 API
export const authAPI = {
  register: async (username: string, email: string, password: string, nickname: string) => {
    const response = await api.post('/auth/register', { username, email, password, nickname });
    return response.data;
  },
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  getMe: async (): Promise<{ user: User }> => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// 친구 API
export const friendAPI = {
  getFriends: async (): Promise<{ friends: UserWithFriendStatus[] }> => {
    const response = await api.get('/friends');
    return response.data;
  },
  searchUsers: async (query: string): Promise<{ users: UserWithFriendStatus[] }> => {
    const response = await api.get(`/friends/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },
  sendFriendRequest: async (friend_id: number) => {
    const response = await api.post('/friends/request', { friend_id });
    return response.data;
  },
  getFriendRequests: async (): Promise<{ requests: FriendRequest[] }> => {
    const response = await api.get('/friends/requests');
    return response.data;
  },
  acceptFriendRequest: async (requestId: number) => {
    const response = await api.post(`/friends/accept/${requestId}`);
    return response.data;
  },
};

// 채팅 API
export const chatAPI = {
  getChatRooms: async (): Promise<{ rooms: ChatRoom[] }> => {
    const response = await api.get('/chat/rooms');
    return response.data;
  },
  getMessages: async (roomId: number): Promise<{ messages: Message[] }> => {
    const response = await api.get(`/chat/rooms/${roomId}/messages`);
    return response.data;
  },
  createChatRoom: async (friend_id: number): Promise<{ room_id: number }> => {
    const response = await api.post('/chat/rooms', { friend_id });
    return response.data;
  },
};

