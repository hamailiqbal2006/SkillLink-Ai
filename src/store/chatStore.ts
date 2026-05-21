import { create } from 'zustand';

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  imageUri?: string;
  timestamp: string;
}

export type NegotiationStatus = 'active' | 'converted' | 'closed';

export interface NegotiationSession {
  id: string;
  providerId: string;
  customerId: string;
  messages: ChatMessage[];
  status: NegotiationStatus;
  linkedOrderId?: string;
  providerName: string;
}

interface ChatState {
  negotiationSessions: Record<string, NegotiationSession>;
  createSession: (customerId: string, providerId: string, providerName: string) => string;
  sendMessage: (sessionId: string, senderId: string, text: string, imageUri?: string) => void;
  markConverted: (sessionId: string, orderId: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  negotiationSessions: {},

  createSession: (customerId, providerId, providerName) => {
    // Generate simple ID
    const id = `neg-${Math.random().toString(36).substr(2, 9)}`;
    set((state) => ({
      negotiationSessions: {
        ...state.negotiationSessions,
        [id]: {
          id,
          customerId,
          providerId,
          messages: [],
          status: 'active',
          providerName
        }
      }
    }));
    return id;
  },

  sendMessage: (sessionId, senderId, text, imageUri) => {
    set((state) => {
      const session = state.negotiationSessions[sessionId];
      if (!session) return state;

      const newMsg: ChatMessage = {
        id: `msg-${Math.random().toString(36).substr(2, 9)}`,
        senderId,
        text,
        imageUri,
        timestamp: new Date().toISOString()
      };

      // Auto mock provider replies if customer sends a message and there is no provider message yet
      const willReply = senderId === session.customerId && !session.messages.some(m => m.senderId === session.providerId);

      const updatedMessages = [...session.messages, newMsg];

      // Schedule auto-reply
      if (willReply) {
        setTimeout(() => {
          set((currentState) => {
            const currentSession = currentState.negotiationSessions[sessionId];
            if (!currentSession || currentSession.status !== 'active') return currentState;
            
            const replyMsg: ChatMessage = {
              id: `msg-${Math.random().toString(36).substr(2, 9)}`,
              senderId: currentSession.providerId,
              text: `Salam! Main ye kaam bilkul kar sakta hoon. Mera price estimate Rs. 1500 hoga. Aap location verify kar dein, main abhi nikal jata hoon.`,
              timestamp: new Date().toISOString()
            };
            
            return {
              negotiationSessions: {
                ...currentState.negotiationSessions,
                [sessionId]: {
                  ...currentSession,
                  messages: [...currentSession.messages, replyMsg]
                }
              }
            };
          });
        }, 1500);
      }

      return {
        negotiationSessions: {
          ...state.negotiationSessions,
          [sessionId]: {
            ...session,
            messages: updatedMessages
          }
        }
      };
    });
  },

  markConverted: (sessionId, orderId) => {
    set((state) => {
      const session = state.negotiationSessions[sessionId];
      if (!session) return state;
      return {
        negotiationSessions: {
          ...state.negotiationSessions,
          [sessionId]: {
            ...session,
            status: 'converted',
            linkedOrderId: orderId
          }
        }
      };
    });
  }
}));
