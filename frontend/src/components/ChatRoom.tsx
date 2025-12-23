import React, { useEffect, useState, useRef } from 'react';
import { Message } from '../types';
import { chatAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

interface ChatRoomProps {
  roomId: number;
  otherUserName?: string;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ roomId, otherUserName }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { socket, sendMessage, joinRoom } = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    if (roomId) {
      loadMessages();
      joinRoom(roomId);
    }

    return () => {
      if (socket) {
        socket.off('new_message');
      }
    };
  }, [roomId]);

  useEffect(() => {
    if (socket) {
      const handleNewMessage = (message: Message) => {
        if (message.chat_room_id === roomId) {
          setMessages((prev) => [...prev, message]);
        }
      };

      socket.on('new_message', handleNewMessage);

      return () => {
        socket.off('new_message', handleNewMessage);
      };
    }
  }, [socket, roomId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    try {
      const { messages } = await chatAPI.getMessages(roomId);
      setMessages(messages);
    } catch (error) {
      console.error('메시지 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    sendMessage(roomId, newMessage.trim());
    setNewMessage('');
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full">로딩 중...</div>;
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b bg-white">
        <h2 className="text-lg font-semibold">{otherUserName || '채팅방'}</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">메시지가 없습니다</div>
        ) : (
          <div>
            {messages.map((message) => {
              const isOwn = message.sender_id === user?.id;
              return (
                <div
                  key={message.id}
                  className={`mb-4 flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-xs lg:max-w-md ${isOwn ? 'order-2' : 'order-1'}`}>
                    {!isOwn && (
                      <div className="text-xs text-gray-500 mb-1">{message.sender_nickname}</div>
                    )}
                    <div
                      className={`rounded-lg px-4 py-2 ${
                        isOwn
                          ? 'bg-yellow-400 text-black'
                          : 'bg-white text-gray-800 border border-gray-200'
                      }`}
                    >
                      <div>{message.content}</div>
                      <div className={`text-xs mt-1 ${isOwn ? 'text-gray-600' : 'text-gray-500'}`}>
                        {formatTime(message.created_at)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-4 border-t bg-white">
        <div className="flex">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="메시지를 입력하세요..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
          <button
            type="submit"
            className="bg-yellow-400 hover:bg-yellow-500 text-black px-6 py-2 rounded-r-lg font-semibold"
          >
            전송
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatRoom;

