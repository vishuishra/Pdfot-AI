import { Router } from 'express';
import { AudioController } from '../controllers/audioController';

const router = Router();
const audioController = new AudioController();

// Audio routes
router.post('/synthesize', (req, res, next) => audioController.synthesizeSpeech(req, res, next));
router.get('/:audioId', (req, res, next) => audioController.getAudioInfo(req, res, next));

export default router;
