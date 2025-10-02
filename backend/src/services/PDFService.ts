import pdf from 'pdf-parse';
import { v4 as uuidv4 } from 'uuid';
import { OpenAIService } from './OpenAIService';
import { PineconeService } from './PineconeService';

export class PDFService {
  private openaiService: OpenAIService;
  private pineconeService: PineconeService;

  constructor() {
    this.openaiService = new OpenAIService();
    this.pineconeService = new PineconeService();
  }

  async processPDF(buffer: Buffer, filename: string): Promise<{
    documentId: string;
    chunks: Array<{
      id: string;
      text: string;
      pageNumber: number;
      chunkIndex: number;
    }>;
  }> {
    try {
      // Parse PDF
      const pdfData = await pdf(buffer);
      const documentId = uuidv4();

      // Split text into chunks
      const chunks = this.chunkText(pdfData.text, pdfData.numpages, filename);

      // Generate embeddings for each chunk
      const vectors = [];
      for (const chunk of chunks) {
        const embedding = await this.openaiService.generateEmbedding(chunk.text);
        
        vectors.push({
          id: chunk.id,
          values: embedding,
          metadata: {
            text: chunk.text,
            pageNumber: chunk.pageNumber,
            documentName: filename,
            chunkIndex: chunk.chunkIndex,
          },
        });
      }

      // Store vectors in Pinecone
      await this.pineconeService.upsertVectors(vectors);

      return {
        documentId,
        chunks,
      };
    } catch (error) {
      console.error('❌ PDF processing error:', error);
      throw error;
    }
  }

  private chunkText(text: string, totalPages: number, filename: string): Array<{
    id: string;
    text: string;
    pageNumber: number;
    chunkIndex: number;
  }> {
    const chunks: Array<{
      id: string;
      text: string;
      pageNumber: number;
      chunkIndex: number;
    }> = [];

    // Split text by pages (approximate)
    const wordsPerPage = Math.ceil(text.split(' ').length / totalPages);
    const words = text.split(' ');
    
    let currentPage = 1;
    let chunkIndex = 0;

    for (let i = 0; i < words.length; i += wordsPerPage) {
      const chunkWords = words.slice(i, i + wordsPerPage);
      const chunkText = chunkWords.join(' ').trim();

      if (chunkText.length > 0) {
        chunks.push({
          id: uuidv4(),
          text: chunkText,
          pageNumber: currentPage,
          chunkIndex,
        });
        chunkIndex++;
      }

      currentPage = Math.min(currentPage + 1, totalPages);
    }

    return chunks;
  }

  async searchSimilarChunks(
    query: string,
    documentName?: string
  ): Promise<Array<{
    text: string;
    pageNumber: number;
    documentName: string;
    score: number;
  }>> {
    try {
      // Generate embedding for the query
      const queryEmbedding = await this.openaiService.generateEmbedding(query);

      // Search in Pinecone
      const filter = documentName ? { documentName: { $eq: documentName } } : undefined;
      const results = await this.pineconeService.searchVectors(queryEmbedding, 5, filter);

      return results.map(result => ({
        text: result.metadata.text,
        pageNumber: result.metadata.pageNumber,
        documentName: result.metadata.documentName,
        score: result.score,
      }));
    } catch (error) {
      console.error('❌ PDF search error:', error);
      throw error;
    }
  }
}
