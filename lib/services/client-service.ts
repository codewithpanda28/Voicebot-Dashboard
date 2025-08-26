import type { Client } from '@/lib/models/Client';

export interface ClientData {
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

export class ClientService {
  static async getAllClients(): Promise<ClientData[]> {
    const response = await fetch('/api/clients');
    if (!response.ok) {
      throw new Error('Failed to fetch clients');
    }
    return response.json();
  }

  static async getClientById(id: string): Promise<ClientData> {
    const response = await fetch(`/api/clients/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch client');
    }
    return response.json();
  }

  static async createClient(clientData: Omit<ClientData, 'id' | 'createdAt'>): Promise<ClientData> {
    const response = await fetch('/api/clients', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...clientData,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      }),
    });
    if (!response.ok) {
      throw new Error('Failed to create client');
    }
    return response.json();
  }

  static async updateClient(id: string, clientData: Partial<ClientData>): Promise<ClientData> {
    const response = await fetch(`/api/clients/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(clientData),
    });
    if (!response.ok) {
      throw new Error('Failed to update client');
    }
    return response.json();
  }

  static async deleteClient(id: string): Promise<void> {
    const response = await fetch(`/api/clients/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete client');
    }
  }

  static async toggleClientStatus(id: string, isActive: boolean): Promise<ClientData> {
    return this.updateClient(id, { isActive });
  }
}
