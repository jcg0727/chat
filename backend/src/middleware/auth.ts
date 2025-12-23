import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

export interface AuthRequest extends Request {
  userId?: number;
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization || req.headers['Authorization'];
    
    if (!authHeader) {
      return res.status(401).json({ error: '인증 토큰이 필요합니다' });
    }

    const token = authHeader.startsWith('Bearer ') 
      ? authHeader.split(' ')[1] 
      : authHeader;
    
    if (!token) {
      return res.status(401).json({ error: '인증 토큰이 필요합니다' });
    }
    
    const decoded = verifyToken(token);
    req.userId = decoded.userId;
    next();
  } catch (error: any) {
    return res.status(401).json({ error: '유효하지 않은 토큰입니다' });
  }
};

