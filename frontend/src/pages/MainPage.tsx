import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import FriendsList from '../components/FriendsList';
import FriendRequests from '../components/FriendRequests';
import UserSearch from '../components/UserSearch';
import ChatList from '../components/ChatList';
import ChatRoom from '../components/ChatRoom';

const MainPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'friends' | 'chats' | 'requests' | 'search'>('chats');
  const [selectedRoomId, setSelectedRoomId] = useState<number | undefined>();
  const [selectedRoomName, setSelectedRoomName] = useState<string | undefined>();
  const [selectedFriendId, setSelectedFriendId] = useState<number | undefined>();

  const handleSelectRoom = (roomId: number, otherUserName?: string) => {
    setSelectedRoomId(roomId);
    setSelectedRoomName(otherUserName);
    setSelectedFriendId(undefined);
  };

  const handleSelectFriend = (roomId: number, friendName: string) => {
    setSelectedRoomId(roomId);
    setSelectedRoomName(friendName);
    setSelectedFriendId(undefined);
    setActiveTab('chats');
  };

  return (
    <div className="h-screen flex flex-col">
      {/* 헤더 */}
      <header className="bg-yellow-400 p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">카카오톡 웹</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm">{user?.nickname}</span>
          <button
            onClick={logout}
            className="bg-white hover:bg-gray-100 text-black px-4 py-2 rounded"
          >
            로그아웃
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* 사이드바 */}
        <div className="w-80 border-r bg-white flex flex-col">
          {/* 탭 메뉴 */}
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('chats')}
              className={`flex-1 px-4 py-2 text-center ${
                activeTab === 'chats' ? 'bg-yellow-400 font-semibold' : 'hover:bg-gray-100'
              }`}
            >
              채팅
            </button>
            <button
              onClick={() => setActiveTab('friends')}
              className={`flex-1 px-4 py-2 text-center ${
                activeTab === 'friends' ? 'bg-yellow-400 font-semibold' : 'hover:bg-gray-100'
              }`}
            >
              친구
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`flex-1 px-4 py-2 text-center ${
                activeTab === 'requests' ? 'bg-yellow-400 font-semibold' : 'hover:bg-gray-100'
              }`}
            >
              요청
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`flex-1 px-4 py-2 text-center ${
                activeTab === 'search' ? 'bg-yellow-400 font-semibold' : 'hover:bg-gray-100'
              }`}
            >
              검색
            </button>
          </div>

          {/* 탭 내용 */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'chats' && (
              <ChatList onSelectRoom={handleSelectRoom} selectedRoomId={selectedRoomId} />
            )}
            {activeTab === 'friends' && <FriendsList onSelectFriend={handleSelectFriend} />}
            {activeTab === 'requests' && <FriendRequests />}
            {activeTab === 'search' && <UserSearch />}
          </div>
        </div>

        {/* 메인 채팅 영역 */}
        <div className="flex-1 flex flex-col">
          {selectedRoomId ? (
            <ChatRoom roomId={selectedRoomId} otherUserName={selectedRoomName} />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              채팅방을 선택하세요
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MainPage;

