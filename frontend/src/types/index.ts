// API Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// Chat Types
export interface ChatSession {
  _id?: string;
  sessionId: string;
  userId?: string;
  title: string;
  messages: Message[];
  assistantId: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface Message {
  messageId: string;
  role: 'user' | 'assistant';
  content: string;
  citations: Citation[];
  timestamp: string;
  audioUrl?: string;
}

export interface Citation {
  text: string;
  pageNumber: number;
  documentName: string;
  confidence: number;
}

// Document Types
export interface Document {
  _id?: string;
  documentId: string;
  filename: string;
  uploadedAt: string;
  status: 'processing' | 'ready' | 'error';
  metadata: {
    pages: number;
    size: number;
    mimeType: string;
  };
}

// UI Types
export interface ChatMessageProps {
  message: Message;
  isLoading?: boolean;
}

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface PDFViewerProps {
  documentId: string;
  pageNumber?: number;
  onPageChange?: (page: number) => void;
}

// Store Types
export interface ChatStore {
  sessions: ChatSession[];
  currentSession: ChatSession | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  createSession: (title?: string) => Promise<void>;
  loadSessions: () => Promise<void>;
  selectSession: (sessionId: string) => void;
  sendMessage: (content: string) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  clearError: () => void;
}

export interface DocumentStore {
  documents: Document[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  uploadDocument: (file: File) => Promise<void>;
  loadDocuments: () => Promise<void>;
  deleteDocument: (documentId: string) => Promise<void>;
  clearError: () => void;
}
