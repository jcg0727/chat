import React, { useEffect, useState } from 'react';
import { ChatRoom } from '../types';
import { chatAPI } from '../services/api';

interface ChatListProps {
  onSelectRoom: (roomId: number, otherUserName?: string) => void;
  selectedRoomId?: number;
}

const ChatList: React.FC<ChatListProps> = ({ onSelectRoom, selectedRoomId }) => {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRooms();
    const interval = setInterval(loadRooms, 3000); // 3초마다 갱신
    return () => clearInterval(interval);
  }, []);

  const loadRooms = async () => {
    try {
      const { rooms } = await chatAPI.getChatRooms();
      setRooms(rooms);
    } catch (error) {
      console.error('채팅방 목록 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}시간 전`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return <div className="p-4">로딩 중...</div>;
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">채팅</h2>
      </div>
      {rooms.length === 0 ? (
        <div className="p-4 text-gray-500 text-center">채팅방이 없습니다</div>
      ) : (
        <div>
          {rooms.map((room) => (
            <div
              key={room.id}
              onClick={() => onSelectRoom(room.id, room.other_user_nickname)}
              className={`p-4 border-b hover:bg-gray-100 cursor-pointer ${
                selectedRoomId === room.id ? 'bg-yellow-50' : ''
              }`}
            >
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                  {room.other_user_avatar ? (
                    <img src={room.other_user_avatar} alt={room.other_user_nickname} className="w-full h-full rounded-full" />
                  ) : (
                    <span className="text-gray-600">{room.other_user_nickname?.[0] || '?'}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <div className="font-semibold truncate">{room.other_user_nickname || '알 수 없음'}</div>
                    {room.last_message_time && (
                      <div className="text-xs text-gray-500 ml-2">{formatTime(room.last_message_time)}</div>
                    )}
                  </div>
                  {room.last_message && (
                    <div className="text-sm text-gray-600 truncate">{room.last_message}</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatList;

