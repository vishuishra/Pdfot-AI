import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { DocumentModel } from '../models/Document';
import { PDFService } from '../services/PDFService';
import { AppError } from '../types';

export class DocumentController {
  private pdfService: PDFService;

  constructor() {
    this.pdfService = new PDFService();
  }

  async uploadDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new AppError('No file uploaded', 400);
      }

      const { originalname, mimetype, size, buffer } = req.file;
      const documentId = uuidv4();

      // Create document record
      const document = new DocumentModel({
        documentId,
        filename: originalname,
        status: 'processing',
        metadata: {
          pages: 0, // Will be updated after processing
          size,
          mimeType: mimetype,
        },
      });

      await document.save();

      // Process PDF in the background
      this.processPDFAsync(documentId, buffer, originalname);

      res.status(201).json({
        success: true,
        data: {
          documentId,
          filename: originalname,
          status: 'processing',
        },
        message: 'Document uploaded successfully. Processing in background.',
      });
    } catch (error) {
      next(error);
    }
  }

  private async processPDFAsync(documentId: string, buffer: Buffer, filename: string): Promise<void> {
    try {
      const result = await this.pdfService.processPDF(buffer, filename);

      // Update document with processing results
      await DocumentModel.findOneAndUpdate(
        { documentId },
        {
          status: 'ready',
          'metadata.pages': result.chunks.length,
        }
      );

      console.log(`✅ Document ${filename} processed successfully`);
    } catch (error) {
      console.error(`❌ Error processing document ${filename}:`, error);
      
      // Update document status to error
      await DocumentModel.findOneAndUpdate(
        { documentId },
        { status: 'error' }
      );
    }
  }

  async getDocuments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const filter: any = {};
      if (status) {
        filter.status = status;
      }

      const documents = await DocumentModel.find(filter)
        .sort({ uploadedAt: -1 })
        .skip(skip)
        .limit(Number(limit));

      const total = await DocumentModel.countDocuments(filter);

      res.json({
        success: true,
        data: {
          documents,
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

  async getDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { documentId } = req.params;

      const document = await DocumentModel.findOne({ documentId });
      if (!document) {
        throw new AppError('Document not found', 404);
      }

      res.json({
        success: true,
        data: document,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { documentId } = req.params;

      const document = await DocumentModel.findOne({ documentId });
      if (!document) {
        throw new AppError('Document not found', 404);
      }

      // Delete vectors from Pinecone
      await this.pdfService.pineconeService.deleteVectorsByDocument(document.filename);

      // Delete document from database
      await DocumentModel.findOneAndDelete({ documentId });

      res.json({
        success: true,
        message: 'Document deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
