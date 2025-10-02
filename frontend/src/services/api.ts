const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiService {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, { ...defaultOptions, ...options });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'An error occurred');
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Chat API
  async createChatSession(title?: string): Promise<ApiResponse<ChatSession>> {
    return this.request<ChatSession>('/chat/sessions', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  }

  async getChatSessions(page = 1, limit = 10): Promise<ApiResponse<{ sessions: ChatSession[]; pagination: Pagination }>> {
    return this.request<{ sessions: ChatSession[]; pagination: Pagination }>(`/chat/sessions?page=${page}&limit=${limit}`);
  }

  async getChatSession(sessionId: string): Promise<ApiResponse<ChatSession>> {
    return this.request<ChatSession>(`/chat/sessions/${sessionId}`);
  }

  async sendMessage(sessionId: string, content: string): Promise<ApiResponse<{ userMessage: Message; assistantMessage: Message }>> {
    return this.request<{ userMessage: Message; assistantMessage: Message }>(`/chat/sessions/${sessionId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  }

  async deleteChatSession(sessionId: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/chat/sessions/${sessionId}`, {
      method: 'DELETE',
    });
  }

  // Document API
  async uploadDocument(file: File): Promise<ApiResponse<{ documentId: string; filename: string; status: string }>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.request<{ documentId: string; filename: string; status: string }>('/documents/upload', {
      method: 'POST',
      headers: {}, // Let browser set Content-Type for FormData
      body: formData,
    });
  }

  async getDocuments(page = 1, limit = 10, status?: string): Promise<ApiResponse<{ documents: Document[]; pagination: Pagination }>> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(status && { status }),
    });
    
    return this.request<{ documents: Document[]; pagination: Pagination }>(`/documents?${params}`);
  }

  async getDocument(documentId: string): Promise<ApiResponse<Document>> {
    return this.request<Document>(`/documents/${documentId}`);
  }

  async deleteDocument(documentId: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/documents/${documentId}`, {
      method: 'DELETE',
    });
  }

  // Audio API
  async synthesizeSpeech(text: string): Promise<Blob> {
    const response = await fetch(`${this.baseURL}/audio/synthesize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      throw new Error('Failed to synthesize speech');
    }

    return response.blob();
  }

  // Health check
  async healthCheck(): Promise<ApiResponse<{ message: string; timestamp: string }>> {
    return this.request<{ message: string; timestamp: string }>('/health');
  }
}

export const apiService = new ApiService(API_BASE_URL);
