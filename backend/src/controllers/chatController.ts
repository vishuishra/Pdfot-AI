import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { ChatSessionModel } from '../models/ChatSession';
import { DocumentModel } from '../models/Document';
import { OpenAIService } from '../services/OpenAIService';
import { PDFService } from '../services/PDFService';
import { AppError } from '../types';

export class ChatController {
  private openaiService: OpenAIService;
  private pdfService: PDFService;

  constructor() {
    this.openaiService = new OpenAIService();
    this.pdfService = new PDFService();
  }

  async createChatSession(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { title, assistantId } = req.body;
      const sessionId = uuidv4();

      const chatSession = new ChatSessionModel({
        sessionId,
        title: title || 'New Chat',
        messages: [],
        assistantId: assistantId || 'default',
        isActive: true,
      });

      await chatSession.save();

      res.status(201).json({
        success: true,
        data: chatSession,
        message: 'Chat session created successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async getChatSessions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 10 } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const chatSessions = await ChatSessionModel.find({ isActive: true })
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .select('sessionId title messages createdAt updatedAt');

      const total = await ChatSessionModel.countDocuments({ isActive: true });

      res.json({
        success: true,
        data: {
          sessions: chatSessions,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit)),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getChatSession(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { sessionId } = req.params;

      const chatSession = await ChatSessionModel.findOne({ sessionId, isActive: true });
      if (!chatSession) {
        throw new AppError('Chat session not found', 404);
      }

      res.json({
        success: true,
        data: chatSession,
      });
    } catch (error) {
      next(error);
    }
  }

  async sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { sessionId } = req.params;
      const { content } = req.body;

      if (!content || content.trim().length === 0) {
        throw new AppError('Message content is required', 400);
      }

      // Find the chat session
      const chatSession = await ChatSessionModel.findOne({ sessionId, isActive: true });
      if (!chatSession) {
        throw new AppError('Chat session not found', 404);
      }

      // Add user message
      const userMessage = {
        messageId: uuidv4(),
        role: 'user' as const,
        content: content.trim(),
        citations: [],
        timestamp: new Date(),
      };

      chatSession.messages.push(userMessage);

      // Search for relevant context
      const searchResults = await this.pdfService.searchSimilarChunks(content);
      const context = searchResults
        .map(result => `[Page ${result.pageNumber}] ${result.text}`)
        .join('\n\n');

      // Generate AI response
      const { content: aiContent, citations } = await this.openaiService.generateChatCompletion(
        chatSession.messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
        context
      );

      // Add assistant message
      const assistantMessage = {
        messageId: uuidv4(),
        role: 'assistant' as const,
        content: aiContent,
        citations,
        timestamp: new Date(),
      };

      chatSession.messages.push(assistantMessage);
      chatSession.updatedAt = new Date();

      await chatSession.save();

      res.json({
        success: true,
        data: {
          userMessage,
          assistantMessage,
        },
        message: 'Message sent successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteChatSession(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { sessionId } = req.params;

      const chatSession = await ChatSessionModel.findOne({ sessionId, isActive: true });
      if (!chatSession) {
        throw new AppError('Chat session not found', 404);
      }

      chatSession.isActive = false;
      await chatSession.save();

      res.json({
        success: true,
        message: 'Chat session deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
