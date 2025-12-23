import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  getFriends,
  searchUsers,
  sendFriendRequest,
  getFriendRequests,
  acceptFriendRequest
} from '../controllers/friendController';

const router = Router();

router.use(authenticate);

router.get('/', getFriends);
router.get('/search', searchUsers);
router.post('/request', sendFriendRequest);
router.get('/requests', getFriendRequests);
router.post('/accept/:id', acceptFriendRequest);

export default router;

