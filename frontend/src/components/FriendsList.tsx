import React, { useEffect, useState } from 'react';
import { UserWithFriendStatus } from '../types';
import { friendAPI } from '../services/api';
import { chatAPI } from '../services/api';

interface FriendsListProps {
  onSelectFriend: (roomId: number, friendName: string) => void;
}

const FriendsList: React.FC<FriendsListProps> = ({ onSelectFriend }) => {
  const [friends, setFriends] = useState<UserWithFriendStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFriends();
  }, []);

  const loadFriends = async () => {
    try {
      const { friends } = await friendAPI.getFriends();
      setFriends(friends);
    } catch (error) {
      console.error('친구 목록 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFriendClick = async (friendId: number, friendName: string) => {
    try {
      const { room_id } = await chatAPI.createChatRoom(friendId);
      onSelectFriend(room_id, friendName);
    } catch (error) {
      console.error('채팅방 생성 실패:', error);
    }
  };

  if (loading) {
    return <div className="p-4">로딩 중...</div>;
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">친구</h2>
      </div>
      {friends.length === 0 ? (
        <div className="p-4 text-gray-500 text-center">친구가 없습니다</div>
      ) : (
        <div>
          {friends.map((friend) => (
            <div
              key={friend.id}
              onClick={() => handleFriendClick(friend.id, friend.nickname)}
              className="p-4 border-b hover:bg-gray-100 cursor-pointer flex items-center"
            >
              <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                {friend.avatar_url ? (
                  <img src={friend.avatar_url} alt={friend.nickname} className="w-full h-full rounded-full" />
                ) : (
                  <span className="text-gray-600">{friend.nickname[0]}</span>
                )}
              </div>
              <div>
                <div className="font-semibold">{friend.nickname}</div>
                <div className="text-sm text-gray-500">{friend.username}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FriendsList;

