import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AgentResponse, antigravityAgent } from '../lib/antigravityAgent';

interface AgentContextType {
  response: AgentResponse | null;
  loading: boolean;
  error: string | null;
  processRequest: (text: string) => Promise<void>;
  reset: () => void;
}

const AgentContext = createContext<AgentContextType | undefined>(undefined);

export function AgentProvider({ children }: { children: ReactNode }) {
  const [response, setResponse] = useState<AgentResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processRequest = async (text: string) => {
    try {
      setLoading(true);
      setError(null);
      // Simulate network latency for realistic feel
      await new Promise(res => setTimeout(res, 800));
      const res = await antigravityAgent.processRequest(text);
      setResponse(res);
    } catch (err: any) {
      setError(err.message || 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResponse(null);
    setError(null);
  }

  return (
    <AgentContext.Provider value={{ response, loading, error, processRequest, reset }}>
      {children}
    </AgentContext.Provider>
  );
}

export function useAgent() {
  const context = useContext(AgentContext);
  if (context === undefined) {
    throw new Error('useAgent must be used within an AgentProvider');
  }
  return context;
}
