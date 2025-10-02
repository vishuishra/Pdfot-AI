import { Pinecone } from '@pinecone-database/pinecone';
import { config } from '../config';
import { VectorSearchResult } from '../types';

export class PineconeService {
  private pinecone: Pinecone;
  private index: any;

  constructor() {
    this.pinecone = new Pinecone({
      apiKey: config.pinecone.apiKey,
    });
  }

  async initialize(): Promise<void> {
    try {
      this.index = this.pinecone.index(config.pinecone.indexName);
      console.log('✅ Pinecone initialized successfully');
    } catch (error) {
      console.error('❌ Pinecone initialization error:', error);
      throw error;
    }
  }

  async upsertVectors(vectors: Array<{
    id: string;
    values: number[];
    metadata: {
      text: string;
      pageNumber: number;
      documentName: string;
      chunkIndex: number;
    };
  }>): Promise<void> {
    try {
      await this.index.upsert(vectors);
      console.log(`✅ Upserted ${vectors.length} vectors to Pinecone`);
    } catch (error) {
      console.error('❌ Pinecone upsert error:', error);
      throw error;
    }
  }

  async searchVectors(
    queryVector: number[],
    topK: number = 5,
    filter?: Record<string, any>
  ): Promise<VectorSearchResult[]> {
    try {
      const searchResponse = await this.index.query({
        vector: queryVector,
        topK,
        includeMetadata: true,
        filter,
      });

      return searchResponse.matches.map((match: any) => ({
        id: match.id,
        score: match.score,
        metadata: {
          text: match.metadata.text,
          pageNumber: match.metadata.pageNumber,
          documentName: match.metadata.documentName,
        },
      }));
    } catch (error) {
      console.error('❌ Pinecone search error:', error);
      throw error;
    }
  }

  async deleteVectors(ids: string[]): Promise<void> {
    try {
      await this.index.deleteMany(ids);
      console.log(`✅ Deleted ${ids.length} vectors from Pinecone`);
    } catch (error) {
      console.error('❌ Pinecone delete error:', error);
      throw error;
    }
  }

  async deleteVectorsByDocument(documentName: string): Promise<void> {
    try {
      await this.index.deleteMany({
        filter: { documentName: { $eq: documentName } }
      });
      console.log(`✅ Deleted vectors for document: ${documentName}`);
    } catch (error) {
      console.error('❌ Pinecone delete by document error:', error);
      throw error;
    }
  }
}
