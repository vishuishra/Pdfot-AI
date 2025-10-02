import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { OpenAIService } from '../services/OpenAIService';
import { AppError } from '../types';

export class AudioController {
  private openaiService: OpenAIService;

  constructor() {
    this.openaiService = new OpenAIService();
  }

  async synthesizeSpeech(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { text } = req.body;

      if (!text || text.trim().length === 0) {
        throw new AppError('Text is required for speech synthesis', 400);
      }

      if (text.length > 4000) {
        throw new AppError('Text too long. Maximum 4000 characters allowed.', 400);
      }

      // Generate speech
      const audioBuffer = await this.openaiService.generateSpeech(text.trim());

      // Set response headers
      res.set({
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length.toString(),
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
      });

      res.send(audioBuffer);
    } catch (error) {
      next(error);
    }
  }

  async getAudioInfo(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { audioId } = req.params;

      // In a real implementation, you might store audio metadata in a database
      // For now, we'll return basic info
      res.json({
        success: true,
        data: {
          audioId,
          format: 'mp3',
          duration: 'Unknown', // Would be calculated from actual audio
          createdAt: new Date(),
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
