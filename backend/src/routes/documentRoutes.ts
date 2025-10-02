import { Router } from 'express';
import { DocumentController } from '../controllers/documentController';
import { uploadSingle } from '../middleware/upload';

const router = Router();
const documentController = new DocumentController();

// Document routes
router.post('/upload', uploadSingle, (req, res, next) => documentController.uploadDocument(req, res, next));
router.get('/', (req, res, next) => documentController.getDocuments(req, res, next));
router.get('/:documentId', (req, res, next) => documentController.getDocument(req, res, next));
router.delete('/:documentId', (req, res, next) => documentController.deleteDocument(req, res, next));

export default router;
