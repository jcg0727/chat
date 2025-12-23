import React, { useState } from 'react';
import { UserWithFriendStatus } from '../types';
import { friendAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const UserSearch: React.FC = () => {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<UserWithFriendStatus[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setUsers([]);
      setError('');
      return;
    }

    // 로그인 상태 확인
    if (!user) {
      setError('로그인이 필요합니다. 다시 로그인해주세요.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { users } = await friendAPI.searchUsers(query);
      setUsers(users);
      if (users.length === 0) {
        setError('검색 결과가 없습니다');
      }
    } catch (error: any) {
      console.error('사용자 검색 실패:', error);
      console.error('토큰 확인:', localStorage.getItem('token') ? '있음' : '없음');
      console.error('요청 헤더:', error.config?.headers);
      
      const errorMessage = error.response?.data?.error || '검색 중 오류가 발생했습니다';
      setError(errorMessage);
      
      // 401 오류인 경우 토큰 재확인 안내
      if (error.response?.status === 401) {
        setError('인증이 만료되었습니다. 페이지를 새로고침하거나 다시 로그인해주세요.');
      }
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (userId: number) => {
    try {
      await friendAPI.sendFriendRequest(userId);
      alert('친구 요청이 전송되었습니다');
      setQuery('');
      setUsers([]);
    } catch (error: any) {
      alert(error.response?.data?.error || '친구 요청 전송에 실패했습니다');
    }
  };

  return (
    <div className="p-4 border-b">
      <form onSubmit={handleSearch} className="mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="사용자명, 닉네임, 이메일로 검색..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? '검색 중...' : '검색'}
        </button>
      </form>

      {error && (
        <div className="mb-4 p-2 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
          {error}
        </div>
      )}

      {users.length > 0 && (
        <div className="max-h-64 overflow-y-auto">
          {users.map((user) => (
            <div key={user.id} className="p-2 border-b flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center mr-2">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.nickname} className="w-full h-full rounded-full" />
                  ) : (
                    <span className="text-gray-600 text-sm">{user.nickname[0]}</span>
                  )}
                </div>
                <div>
                  <div className="font-semibold text-sm">{user.nickname}</div>
                  <div className="text-xs text-gray-500">{user.username}</div>
                </div>
              </div>
              {user.friendship_status === 'none' && (
                <button
                  onClick={() => handleSendRequest(user.id)}
                  className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded text-sm"
                >
                  친구 추가
                </button>
              )}
              {user.friendship_status === 'pending' && (
                <span className="text-gray-500 text-sm">요청 대기 중</span>
              )}
              {user.friendship_status === 'accepted' && (
                <span className="text-gray-500 text-sm">친구</span>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && query && users.length === 0 && !error && (
        <div className="text-center text-gray-500 text-sm py-4">
          검색어를 입력하고 검색 버튼을 눌러주세요
        </div>
      )}
    </div>
  );
};

export default UserSearch;

