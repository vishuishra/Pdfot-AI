// Database Types
export interface ChatSession {
  _id?: string;
  sessionId: string;
  userId?: string;
  title: string;
  messages: Message[];
  assistantId: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface Message {
  messageId: string;
  role: 'user' | 'assistant';
  content: string;
  citations: Citation[];
  timestamp: Date;
  audioUrl?: string;
}

export interface Citation {
  text: string;
  pageNumber: number;
  documentName: string;
  confidence: number;
}

export interface Document {
  _id?: string;
  documentId: string;
  filename: string;
  uploadedAt: Date;
  status: 'processing' | 'ready' | 'error';
  metadata: {
    pages: number;
    size: number;
    mimeType: string;
  };
}

// API Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface CreateChatSessionRequest {
  title?: string;
  assistantId?: string;
}

export interface SendMessageRequest {
  content: string;
  sessionId: string;
}

export interface UploadDocumentRequest {
  file: Express.Multer.File;
}

// Service Types
export interface PineconeConfig {
  apiKey: string;
  environment: string;
  indexName: string;
}

export interface OpenAIConfig {
  apiKey: string;
  model: string;
  maxTokens: number;
}

export interface VectorSearchResult {
  id: string;
  score: number;
  metadata: {
    text: string;
    pageNumber: number;
    documentName: string;
  };
}

// Error Types
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}
