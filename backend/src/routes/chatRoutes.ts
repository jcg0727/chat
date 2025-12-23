import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  getChatRooms,
  getMessages,
  createChatRoom
} from '../controllers/chatController';

const router = Router();

router.use(authenticate);

router.get('/rooms', getChatRooms);
router.get('/rooms/:id/messages', getMessages);
router.post('/rooms', createChatRoom);

export default router;

