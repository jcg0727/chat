export interface User {
  id: number;
  username: string;
  email: string;
  nickname: string;
  avatar_url?: string;
  created_at?: string;
}

export interface Friendship {
  id: number;
  user_id: number;
  friend_id: number;
  status: 'pending' | 'accepted';
  created_at: string;
}

export interface UserWithFriendStatus extends User {
  friendship_status?: 'pending' | 'accepted' | 'none';
  friendship_id?: number;
}

export interface ChatRoom {
  id: number;
  type: 'direct' | 'group';
  created_at: string;
  last_message?: string;
  last_message_time?: string;
  other_user_id?: number;
  other_user_nickname?: string;
  other_user_avatar?: string;
}

export interface Message {
  id: number;
  chat_room_id: number;
  sender_id: number;
  content: string;
  message_type: 'text' | 'image' | 'file';
  created_at: string;
  sender_nickname?: string;
  sender_avatar?: string;
}

export interface FriendRequest {
  id: number;
  user_id: number;
  friend_id: number;
  status: string;
  created_at: string;
  requester_id: number;
  username: string;
  nickname: string;
  avatar_url?: string;
}

