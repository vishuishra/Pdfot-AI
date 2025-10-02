import { create } from 'zustand';
import { apiService } from '../services/api';
import { Document } from '../types';

interface DocumentStore {
  documents: Document[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  uploadDocument: (file: File) => Promise<void>;
  loadDocuments: () => Promise<void>;
  deleteDocument: (documentId: string) => Promise<void>;
  clearError: () => void;
}

export const useDocumentStore = create<DocumentStore>((set, get) => ({
  documents: [],
  isLoading: false,
  error: null,

  uploadDocument: async (file: File) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await apiService.uploadDocument(file);
      
      if (response.success && response.data) {
        const newDocument: Document = {
          documentId: response.data.documentId,
          filename: response.data.filename,
          uploadedAt: new Date().toISOString(),
          status: response.data.status as 'processing' | 'ready' | 'error',
          metadata: {
            pages: 0,
            size: file.size,
            mimeType: file.type,
          },
        };

        set(state => ({
          documents: [newDocument, ...state.documents],
          isLoading: false,
        }));

        // Poll for status updates
        pollDocumentStatus(response.data.documentId);
      } else {
        throw new Error(response.error || 'Failed to upload document');
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to upload document',
        isLoading: false,
      });
    }
  },

  loadDocuments: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await apiService.getDocuments();
      
      if (response.success && response.data) {
        set({
          documents: response.data.documents,
          isLoading: false,
        });
      } else {
        throw new Error(response.error || 'Failed to load documents');
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load documents',
        isLoading: false,
      });
    }
  },

  deleteDocument: async (documentId: string) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await apiService.deleteDocument(documentId);
      
      if (response.success) {
        set(state => ({
          documents: state.documents.filter(d => d.documentId !== documentId),
          isLoading: false,
        }));
      } else {
        throw new Error(response.error || 'Failed to delete document');
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete document',
        isLoading: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));

// Helper function to poll document status
const pollDocumentStatus = async (documentId: string) => {
  const maxAttempts = 30; // 5 minutes with 10-second intervals
  let attempts = 0;

  const poll = async () => {
    try {
      const response = await apiService.getDocument(documentId);
      
      if (response.success && response.data) {
        const document = response.data;
        
        // Update document in store
        useDocumentStore.getState().documents = useDocumentStore.getState().documents.map(d =>
          d.documentId === documentId ? document : d
        );

        // Stop polling if document is ready or has error
        if (document.status === 'ready' || document.status === 'error') {
          return;
        }
      }

      attempts++;
      if (attempts < maxAttempts) {
        setTimeout(poll, 10000); // Poll every 10 seconds
      }
    } catch (error) {
      console.error('Error polling document status:', error);
    }
  };

  // Start polling after a short delay
  setTimeout(poll, 2000);
};
