import { create } from 'zustand';
import { apiService } from '../services/api';
import { ChatSession, Message } from '../types';

interface ChatStore {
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

export const useChatStore = create<ChatStore>((set, get) => ({
  sessions: [],
  currentSession: null,
  isLoading: false,
  error: null,

  createSession: async (title?: string) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await apiService.createChatSession(title);
      
      if (response.success && response.data) {
        const newSession = response.data;
        set(state => ({
          sessions: [newSession, ...state.sessions],
          currentSession: newSession,
          isLoading: false,
        }));
      } else {
        throw new Error(response.error || 'Failed to create session');
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create session',
        isLoading: false,
      });
    }
  },

  loadSessions: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await apiService.getChatSessions();
      
      if (response.success && response.data) {
        set({
          sessions: response.data.sessions,
          isLoading: false,
        });
      } else {
        throw new Error(response.error || 'Failed to load sessions');
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load sessions',
        isLoading: false,
      });
    }
  },

  selectSession: (sessionId: string) => {
    const session = get().sessions.find(s => s.sessionId === sessionId);
    if (session) {
      set({ currentSession: session });
    }
  },

  sendMessage: async (content: string) => {
    const { currentSession } = get();
    if (!currentSession) {
      set({ error: 'No active session' });
      return;
    }

    set({ isLoading: true, error: null });
    
    try {
      const response = await apiService.sendMessage(currentSession.sessionId, content);
      
      if (response.success && response.data) {
        const { userMessage, assistantMessage } = response.data;
        
        // Update current session with new messages
        const updatedSession = {
          ...currentSession,
          messages: [...currentSession.messages, userMessage, assistantMessage],
          updatedAt: new Date().toISOString(),
        };

        set(state => ({
          currentSession: updatedSession,
          sessions: state.sessions.map(s => 
            s.sessionId === currentSession.sessionId ? updatedSession : s
          ),
          isLoading: false,
        }));
      } else {
        throw new Error(response.error || 'Failed to send message');
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to send message',
        isLoading: false,
      });
    }
  },

  deleteSession: async (sessionId: string) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await apiService.deleteChatSession(sessionId);
      
      if (response.success) {
        set(state => ({
          sessions: state.sessions.filter(s => s.sessionId !== sessionId),
          currentSession: state.currentSession?.sessionId === sessionId ? null : state.currentSession,
          isLoading: false,
        }));
      } else {
        throw new Error(response.error || 'Failed to delete session');
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete session',
        isLoading: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
