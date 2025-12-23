import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import jwt from 'jsonwebtoken';
import { db } from '../database';
import { Message } from '../types';

interface SocketUser {
  userId: number;
  socketId: string;
}

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export const initializeSocket = (httpServer: HTTPServer) => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: (origin, callback) => {
        // localhost의 모든 변형 허용
        if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
          callback(null, true);
        } else {
          callback(null, true); // 개발 환경에서는 모두 허용
        }
      },
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  const userSockets = new Map<number, Set<string>>(); // userId -> Set of socketIds
  const socketUsers = new Map<string, number>(); // socketId -> userId

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('인증 토큰이 필요합니다'));
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
      (socket as any).userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('유효하지 않은 토큰입니다'));
    }
  });

  io.on('connection', (socket) => {
    const userId = (socket as any).userId;

    // 사용자 소켓 관리
    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set());
    }
    userSockets.get(userId)!.add(socket.id);
    socketUsers.set(socket.id, userId);

    // 온라인 상태 브로드캐스트
    socket.broadcast.emit('user_online', { userId });

    console.log(`사용자 ${userId} 연결됨 (소켓: ${socket.id})`);

    // 채팅방 입장
    socket.on('join_room', async (roomId: number) => {
      socket.join(`room_${roomId}`);
      console.log(`사용자 ${userId}가 채팅방 ${roomId}에 입장`);
    });

    // 메시지 전송
    socket.on('send_message', async (data: { roomId: number; content: string }) => {
      try {
        const { roomId, content } = data;

        // 채팅방 참여 확인
        const participant = await db.get(
          'SELECT * FROM chat_room_participants WHERE chat_room_id = ? AND user_id = ?',
          [roomId, userId]
        );

        if (!participant) {
          socket.emit('error', { message: '채팅방에 접근할 수 없습니다' });
          return;
        }

        // 메시지 저장
        const result = await db.run(
          'INSERT INTO messages (chat_room_id, sender_id, content, message_type) VALUES (?, ?, ?, ?)',
          [roomId, userId, content, 'text']
        );

        const messageId = result.lastID!;

        // 메시지 정보 조회
        const message = await db.get<any>(`
          SELECT 
            m.id,
            m.chat_room_id,
            m.sender_id,
            m.content,
            m.message_type,
            m.created_at,
            u.nickname as sender_nickname,
            u.avatar_url as sender_avatar
          FROM messages m
          INNER JOIN users u ON m.sender_id = u.id
          WHERE m.id = ?
        `, [messageId]);

        // 채팅방의 모든 사용자에게 메시지 전송
        io.to(`room_${roomId}`).emit('new_message', message);
      } catch (error) {
        console.error('메시지 전송 오류:', error);
        socket.emit('error', { message: '메시지 전송에 실패했습니다' });
      }
    });

    // 연결 해제
    socket.on('disconnect', () => {
      const userSocketSet = userSockets.get(userId);
      if (userSocketSet) {
        userSocketSet.delete(socket.id);
        if (userSocketSet.size === 0) {
          userSockets.delete(userId);
          // 오프라인 상태 브로드캐스트
          socket.broadcast.emit('user_offline', { userId });
        }
      }
      socketUsers.delete(socket.id);
      console.log(`사용자 ${userId} 연결 해제 (소켓: ${socket.id})`);
    });
  });

  return io;
};

