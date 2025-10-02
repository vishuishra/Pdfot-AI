import OpenAI from 'openai';
import { config } from '../config';

export class OpenAIService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: config.openai.apiKey,
    });
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await this.openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: text,
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('❌ OpenAI embedding generation error:', error);
      throw error;
    }
  }

  async generateChatCompletion(
    messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
    context?: string
  ): Promise<{ content: string; citations: any[] }> {
    try {
      const systemMessage = {
        role: 'system' as const,
        content: `You are a helpful AI assistant that answers questions based on provided context. 
        When answering, cite specific page numbers from the documents using the format [page:X] where X is the page number.
        If you reference information from the context, always include the appropriate citation.
        ${context ? `\n\nContext from documents:\n${context}` : ''}`,
      };

      const response = await this.openai.chat.completions.create({
        model: config.openai.model,
        messages: [systemMessage, ...messages],
        max_tokens: config.openai.maxTokens,
        temperature: 0.7,
      });

      const content = response.choices[0].message.content || '';
      
      // Extract citations from the response
      const citations = this.extractCitations(content);

      return { content, citations };
    } catch (error) {
      console.error('❌ OpenAI chat completion error:', error);
      throw error;
    }
  }

  async generateSpeech(text: string): Promise<Buffer> {
    try {
      const response = await this.openai.audio.speech.create({
        model: 'tts-1',
        voice: 'alloy',
        input: text,
        response_format: 'mp3',
      });

      const buffer = Buffer.from(await response.arrayBuffer());
      return buffer;
    } catch (error) {
      console.error('❌ OpenAI TTS error:', error);
      throw error;
    }
  }

  private extractCitations(text: string): any[] {
    const citationPattern = /\[page:(\d+)\]/g;
    const citations: any[] = [];
    let match;

    while ((match = citationPattern.exec(text)) !== null) {
      citations.push({
        text: match[0],
        pageNumber: parseInt(match[1], 10),
        documentName: 'Unknown', // This will be updated based on context
        confidence: 0.8, // Default confidence
      });
    }

    return citations;
  }
}
