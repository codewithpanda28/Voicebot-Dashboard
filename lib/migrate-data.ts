import { ClientService } from './services/client-service';

export async function migrateLocalStorageToMongoDB() {
  try {
    // Check if we're in the browser
    if (typeof window === 'undefined') {
      console.log('Migration can only be run in the browser');
      return;
    }

    // Get existing data from localStorage
    const savedClients = localStorage.getItem('voicebot-clients');
    if (!savedClients) {
      console.log('No existing data found in localStorage');
      return;
    }

    const clients = JSON.parse(savedClients);
    console.log(`Found ${clients.length} clients in localStorage`);

    // Migrate each client to MongoDB
    for (const client of clients) {
      try {
        // Check if client already exists in database
        const existingClient = await ClientService.getClientById(client.id);
        console.log(`Client ${client.name} already exists in database, skipping...`);
      } catch (error) {
        // Client doesn't exist, create it
        const { id, createdAt, ...clientData } = client;
        await ClientService.createClient({
          ...clientData,
          id: client.id,
          createdAt: client.createdAt,
        });
        console.log(`Migrated client: ${client.name}`);
      }
    }

    console.log('Migration completed successfully!');
    
    // Optionally, you can clear localStorage after successful migration
    // localStorage.removeItem('voicebot-clients');
    
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// Function to check if migration is needed
export function needsMigration(): boolean {
  if (typeof window === 'undefined') return false;
  
  const savedClients = localStorage.getItem('voicebot-clients');
  return !!savedClients;
}
