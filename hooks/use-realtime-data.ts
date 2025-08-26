import { useState, useEffect, useCallback } from 'react';

interface Client {
  id: string;
  name: string;
  useCase: string;
  webhookUrl: string;
  isActive: boolean;
  createdAt: string;
  type: "voice" | "chat" | "hybrid" | "multimodal" | "chat-image";
  branding?: {
    logo?: string;
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    botMessageColor: string;
    userMessageColor: string;
    borderRadius: string;
    fontFamily: string;
    customCSS?: string;
    welcomeMessage?: string;
  };
}

interface RealtimeData {
  clients: Client[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useRealtimeData(): RealtimeData {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/clients');
      if (!response.ok) {
        throw new Error('Failed to fetch clients');
      }
      const data = await response.json();
      setClients(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    // Initial fetch
    fetchClients();

    // Set up Server-Sent Events for real-time updates
    const eventSource = new EventSource('/api/realtime');

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'initial') {
          setClients(data.clients);
          setLoading(false);
        } else if (data.type === 'update') {
          // Refresh data when updates occur
          fetchClients();
        }
      } catch (err) {
        console.error('Error parsing SSE data:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.error('SSE error:', err);
      setError('Connection lost. Trying to reconnect...');
      // Fallback to polling if SSE fails
      setTimeout(fetchClients, 5000);
    };

    return () => {
      eventSource.close();
    };
  }, [fetchClients]);

  return { clients, loading, error, refresh };
}
