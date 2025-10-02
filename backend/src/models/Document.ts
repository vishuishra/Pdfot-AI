import mongoose, { Schema, Document } from 'mongoose';
import { Document as DocumentType } from '../types';

const DocumentSchema = new Schema<DocumentType>({
  documentId: { type: String, required: true, unique: true },
  filename: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
  status: { 
    type: String, 
    required: true, 
    enum: ['processing', 'ready', 'error'],
    default: 'processing'
  },
  metadata: {
    pages: { type: Number, required: true },
    size: { type: Number, required: true },
    mimeType: { type: String, required: true },
  },
}, {
  timestamps: true,
});

// Indexes for better query performance
DocumentSchema.index({ documentId: 1 });
DocumentSchema.index({ status: 1 });
DocumentSchema.index({ uploadedAt: -1 });

export const DocumentModel = mongoose.model<DocumentType & Document>('Document', DocumentSchema);
