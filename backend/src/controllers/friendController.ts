import { Response } from 'express';
import { db } from '../database';
import { AuthRequest } from '../middleware/auth';
import { User, UserWithFriendStatus, Friendship } from '../types';

export const getFriends = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const friends = await db.all<UserWithFriendStatus>(`
      SELECT DISTINCT u.id, u.username, u.email, u.nickname, u.avatar_url, u.created_at,
             'accepted' as friendship_status
      FROM users u
      INNER JOIN friendships f ON (
        (f.user_id = ? AND f.friend_id = u.id) OR 
        (f.user_id = u.id AND f.friend_id = ?)
      )
      WHERE f.status = 'accepted' AND u.id != ?
      ORDER BY u.nickname
    `, [userId, userId, userId]);

    res.json({ friends });
  } catch (error) {
    console.error('친구 목록 조회 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다' });
  }
};

export const searchUsers = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const query = req.query.q as string;

    if (!query) {
      return res.status(400).json({ error: '검색어를 입력해주세요' });
    }

    const users = await db.all<UserWithFriendStatus>(`
      SELECT u.id, u.username, u.email, u.nickname, u.avatar_url, u.created_at,
             f.status as friendship_status, f.id as friendship_id
      FROM users u
      LEFT JOIN friendships f ON (
        (f.user_id = ? AND f.friend_id = u.id) OR 
        (f.user_id = u.id AND f.friend_id = ?)
      )
      WHERE (u.username LIKE ? OR u.nickname LIKE ? OR u.email LIKE ?) AND u.id != ?
      ORDER BY u.nickname
      LIMIT 20
    `, [
      userId,
      userId,
      `%${query}%`,
      `%${query}%`,
      `%${query}%`,
      userId
    ]);

    const usersWithStatus = users.map(user => ({
      ...user,
      friendship_status: user.friendship_status || 'none'
    }));

    res.json({ users: usersWithStatus });
  } catch (error) {
    console.error('사용자 검색 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다' });
  }
};

export const sendFriendRequest = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { friend_id } = req.body;

    if (!friend_id) {
      return res.status(400).json({ error: '친구 ID를 입력해주세요' });
    }

    if (userId === friend_id) {
      return res.status(400).json({ error: '자기 자신에게 친구 요청을 보낼 수 없습니다' });
    }

    // 이미 친구인지 확인
    const existingFriendship = await db.get<Friendship>(`
      SELECT * FROM friendships 
      WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)
    `, [userId, friend_id, friend_id, userId]);

    if (existingFriendship) {
      return res.status(400).json({ error: '이미 친구이거나 친구 요청이 존재합니다' });
    }

    // 친구 요청 생성
    await db.run(
      'INSERT INTO friendships (user_id, friend_id, status) VALUES (?, ?, ?)',
      [userId, friend_id, 'pending']
    );

    res.json({ message: '친구 요청이 전송되었습니다' });
  } catch (error) {
    console.error('친구 요청 전송 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다' });
  }
};

export const getFriendRequests = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const requests = await db.all<any>(`
      SELECT f.id, f.user_id, f.friend_id, f.status, f.created_at,
             u.id as requester_id, u.username, u.nickname, u.avatar_url
      FROM friendships f
      INNER JOIN users u ON f.user_id = u.id
      WHERE f.friend_id = ? AND f.status = 'pending'
      ORDER BY f.created_at DESC
    `, [userId]);

    res.json({ requests });
  } catch (error) {
    console.error('친구 요청 목록 조회 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다' });
  }
};

export const acceptFriendRequest = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const requestId = parseInt(req.params.id);

    // 친구 요청 찾기
    const request = await db.get<Friendship>(
      'SELECT * FROM friendships WHERE id = ? AND friend_id = ? AND status = ?',
      [requestId, userId, 'pending']
    );

    if (!request) {
      return res.status(404).json({ error: '친구 요청을 찾을 수 없습니다' });
    }

    // 친구 요청 수락 (양방향 친구 관계 생성)
    await db.run(
      'UPDATE friendships SET status = ? WHERE id = ?',
      ['accepted', requestId]
    );

    // 반대 방향 친구 관계도 생성 (이미 존재하지 않는 경우)
    const reverseFriendship = await db.get<Friendship>(`
      SELECT * FROM friendships 
      WHERE user_id = ? AND friend_id = ?
    `, [userId, request.user_id]);

    if (!reverseFriendship) {
      await db.run(
        'INSERT INTO friendships (user_id, friend_id, status) VALUES (?, ?, ?)',
        [userId, request.user_id, 'accepted']
      );
    }

    res.json({ message: '친구 요청이 수락되었습니다' });
  } catch (error) {
    console.error('친구 요청 수락 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다' });
  }
};

