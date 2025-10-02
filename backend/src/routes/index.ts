import { Router } from 'express';
import chatRoutes from './chatRoutes';
import documentRoutes from './documentRoutes';
import audioRoutes from './audioRoutes';

const router = Router();

// API routes
router.use('/chat', chatRoutes);
router.use('/documents', documentRoutes);
router.use('/audio', audioRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'PDF Chatbot API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
