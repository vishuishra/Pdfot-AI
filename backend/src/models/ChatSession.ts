import mongoose, { Schema, Document } from 'mongoose';
import { ChatSession, Message, Citation } from '../types';

const CitationSchema = new Schema<Citation>({
  text: { type: String, required: true },
  pageNumber: { type: Number, required: true },
  documentName: { type: String, required: true },
  confidence: { type: Number, required: true, min: 0, max: 1 },
});

const MessageSchema = new Schema<Message>({
  messageId: { type: String, required: true, unique: true },
  role: { type: String, required: true, enum: ['user', 'assistant'] },
  content: { type: String, required: true },
  citations: [CitationSchema],
  timestamp: { type: Date, default: Date.now },
  audioUrl: { type: String },
});

const ChatSessionSchema = new Schema<ChatSession>({
  sessionId: { type: String, required: true, unique: true },
  userId: { type: String },
  title: { type: String, required: true },
  messages: [MessageSchema],
  assistantId: { type: String, required: true },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
});

// Indexes for better query performance
ChatSessionSchema.index({ sessionId: 1 });
ChatSessionSchema.index({ userId: 1 });
ChatSessionSchema.index({ isActive: 1 });
ChatSessionSchema.index({ createdAt: -1 });

export const ChatSessionModel = mongoose.model<ChatSession & Document>('ChatSession', ChatSessionSchema);
