import { Router } from 'express';
import { ChatController } from '../controllers/chatController';

const router = Router();
const chatController = new ChatController();

// Chat session routes
router.post('/sessions', (req, res, next) => chatController.createChatSession(req, res, next));
router.get('/sessions', (req, res, next) => chatController.getChatSessions(req, res, next));
router.get('/sessions/:sessionId', (req, res, next) => chatController.getChatSession(req, res, next));
router.delete('/sessions/:sessionId', (req, res, next) => chatController.deleteChatSession(req, res, next));

// Message routes
router.post('/sessions/:sessionId/messages', (req, res, next) => chatController.sendMessage(req, res, next));

export default router;
