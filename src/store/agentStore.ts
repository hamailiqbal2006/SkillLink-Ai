import { create } from 'zustand';
import { AgentResponse, antigravityAgent } from '../lib/antigravityAgent';

interface AgentState {
  response: AgentResponse | null;
  loading: boolean;
  error: string | null;
  processRequest: (text: string) => Promise<void>;
  reset: () => void;
}

export const useAgentStore = create<AgentState>((set) => ({
  response: null,
  loading: false,
  error: null,
  processRequest: async (text: string) => {
    try {
      set({ loading: true, error: null });
      // Artificial delay for realistic feel
      await new Promise(res => setTimeout(res, 800));
      const res = await antigravityAgent.processRequest(text);
      set({ response: res });
    } catch (err: any) {
      set({ error: err.message || 'Unknown error occurred' });
    } finally {
      set({ loading: false });
    }
  },
  reset: () => set({ response: null, error: null }),
}));
