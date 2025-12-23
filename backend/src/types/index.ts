export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  nickname: string;
  avatar_url?: string;
  created_at: string;
}

export interface Friendship {
  id: number;
  user_id: number;
  friend_id: number;
  status: 'pending' | 'accepted';
  created_at: string;
}

export interface ChatRoom {
  id: number;
  type: 'direct' | 'group';
  created_at: string;
}

export interface ChatRoomParticipant {
  id: number;
  chat_room_id: number;
  user_id: number;
  joined_at: string;
}

export interface Message {
  id: number;
  chat_room_id: number;
  sender_id: number;
  content: string;
  message_type: 'text' | 'image' | 'file';
  created_at: string;
}

export interface UserWithFriendStatus extends User {
  friendship_status?: 'pending' | 'accepted' | 'none';
  friendship_id?: number;
}

