import { Response } from 'express';
import { db } from '../database';
import { AuthRequest } from '../middleware/auth';
import { ChatRoom, Message, ChatRoomParticipant } from '../types';

export const getChatRooms = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const rooms = await db.all<any>(`
      SELECT 
        cr.id,
        cr.type,
        cr.created_at,
        (
          SELECT content 
          FROM messages 
          WHERE chat_room_id = cr.id 
          ORDER BY created_at DESC 
          LIMIT 1
        ) as last_message,
        (
          SELECT created_at 
          FROM messages 
          WHERE chat_room_id = cr.id 
          ORDER BY created_at DESC 
          LIMIT 1
        ) as last_message_time,
        (
          SELECT u.id
          FROM chat_room_participants crp2
          INNER JOIN users u ON crp2.user_id = u.id
          WHERE crp2.chat_room_id = cr.id AND crp2.user_id != ?
          LIMIT 1
        ) as other_user_id,
        (
          SELECT u.nickname
          FROM chat_room_participants crp2
          INNER JOIN users u ON crp2.user_id = u.id
          WHERE crp2.chat_room_id = cr.id AND crp2.user_id != ?
          LIMIT 1
        ) as other_user_nickname,
        (
          SELECT u.avatar_url
          FROM chat_room_participants crp2
          INNER JOIN users u ON crp2.user_id = u.id
          WHERE crp2.chat_room_id = cr.id AND crp2.user_id != ?
          LIMIT 1
        ) as other_user_avatar
      FROM chat_rooms cr
      INNER JOIN chat_room_participants crp ON cr.id = crp.chat_room_id
      WHERE crp.user_id = ?
      ORDER BY last_message_time DESC, cr.created_at DESC
    `, [userId, userId, userId, userId]);

    res.json({ rooms });
  } catch (error) {
    console.error('채팅방 목록 조회 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다' });
  }
};

export const getMessages = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const roomId = parseInt(req.params.id);

    // 채팅방 참여 확인
    const participant = await db.get<ChatRoomParticipant>(
      'SELECT * FROM chat_room_participants WHERE chat_room_id = ? AND user_id = ?',
      [roomId, userId]
    );

    if (!participant) {
      return res.status(403).json({ error: '채팅방에 접근할 수 없습니다' });
    }

    const messages = await db.all<any>(`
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
      WHERE m.chat_room_id = ?
      ORDER BY m.created_at ASC
    `, [roomId]);

    res.json({ messages });
  } catch (error) {
    console.error('메시지 조회 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다' });
  }
};

export const createChatRoom = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { friend_id } = req.body;

    if (!friend_id) {
      return res.status(400).json({ error: '친구 ID를 입력해주세요' });
    }

    // 친구 관계 확인
    const friendship = await db.get<any>(`
      SELECT * FROM friendships 
      WHERE ((user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?))
      AND status = 'accepted'
    `, [userId, friend_id, friend_id, userId]);

    if (!friendship) {
      return res.status(403).json({ error: '친구 관계가 아닙니다' });
    }

    // 기존 채팅방 확인
    const existingRoom = await db.get<any>(`
      SELECT cr.id
      FROM chat_rooms cr
      INNER JOIN chat_room_participants crp1 ON cr.id = crp1.chat_room_id
      INNER JOIN chat_room_participants crp2 ON cr.id = crp2.chat_room_id
      WHERE cr.type = 'direct'
      AND crp1.user_id = ? AND crp2.user_id = ?
    `, [userId, friend_id]);

    if (existingRoom) {
      return res.json({ room_id: existingRoom.id });
    }

    // 새 채팅방 생성
    const roomResult = await db.run(
      'INSERT INTO chat_rooms (type) VALUES (?)',
      ['direct']
    );

    const roomId = roomResult.lastID!;

    // 참여자 추가
    await db.run(
      'INSERT INTO chat_room_participants (chat_room_id, user_id) VALUES (?, ?)',
      [roomId, userId]
    );
    await db.run(
      'INSERT INTO chat_room_participants (chat_room_id, user_id) VALUES (?, ?)',
      [roomId, friend_id]
    );

    res.status(201).json({ room_id: roomId });
  } catch (error) {
    console.error('채팅방 생성 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다' });
  }
};

