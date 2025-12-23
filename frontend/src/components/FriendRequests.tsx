import React, { useEffect, useState } from 'react';
import { FriendRequest } from '../types';
import { friendAPI } from '../services/api';

const FriendRequests: React.FC = () => {
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const { requests } = await friendAPI.getFriendRequests();
      setRequests(requests);
    } catch (error) {
      console.error('친구 요청 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId: number) => {
    try {
      await friendAPI.acceptFriendRequest(requestId);
      loadRequests();
    } catch (error) {
      console.error('친구 요청 수락 실패:', error);
    }
  };

  if (loading) {
    return <div className="p-4">로딩 중...</div>;
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">친구 요청</h2>
      </div>
      {requests.length === 0 ? (
        <div className="p-4 text-gray-500 text-center">받은 친구 요청이 없습니다</div>
      ) : (
        <div>
          {requests.map((request) => (
            <div key={request.id} className="p-4 border-b flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                  {request.avatar_url ? (
                    <img src={request.avatar_url} alt={request.nickname} className="w-full h-full rounded-full" />
                  ) : (
                    <span className="text-gray-600">{request.nickname[0]}</span>
                  )}
                </div>
                <div>
                  <div className="font-semibold">{request.nickname}</div>
                  <div className="text-sm text-gray-500">{request.username}</div>
                </div>
              </div>
              <button
                onClick={() => handleAccept(request.id)}
                className="bg-yellow-400 hover:bg-yellow-500 text-white px-4 py-2 rounded"
              >
                수락
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FriendRequests;

