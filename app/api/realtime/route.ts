import { NextRequest, NextResponse } from 'next/server';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
import connectDB from '@/lib/mongodb';
import Client from '@/lib/models/Client';

export async function GET(request: NextRequest) {
  const response = new NextResponse(
    new ReadableStream({
      start(controller) {
        const sendData = (data: any) => {
          const message = `data: ${JSON.stringify(data)}\n\n`;
          controller.enqueue(new TextEncoder().encode(message));
        };

        const sendHeartbeat = () => {
          controller.enqueue(new TextEncoder().encode(': heartbeat\n\n'));
        };

        // Send initial data
        const sendInitialData = async () => {
          try {
            await connectDB();
            const clients = await Client.find({}).sort({ createdAt: -1 });
            sendData({ type: 'initial', clients });
          } catch (error) {
            console.error('Error sending initial data:', error);
            sendData({ type: 'error', message: 'Failed to load data' });
          }
        };

        // Start initial payload
        sendInitialData();

        // Start MongoDB change stream to push updates
        let changeStream: any;
        (async () => {
          try {
            await connectDB();
            changeStream = (Client as any).watch([], { fullDocument: 'updateLookup' });
            changeStream.on('change', async () => {
              // Notify client there was an update; frontend will refresh list
              sendData({ type: 'update' });
            });
            changeStream.on('error', (err: any) => {
              console.error('Change stream error:', err);
              sendData({ type: 'error', message: 'Realtime connection error' });
            });
          } catch (err) {
            console.error('Failed to initialize change stream:', err);
          }
        })();

        // Send heartbeat every 30 seconds
        const heartbeatInterval = setInterval(sendHeartbeat, 30000);

        // Cleanup on close
        request.signal.addEventListener('abort', () => {
          clearInterval(heartbeatInterval);
          try {
            if (changeStream) {
              changeStream.close();
            }
          } catch (err) {
            console.error('Error closing change stream:', err);
          }
          controller.close();
        });
      },
    }),
    {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control',
      },
    }
  );

  return response;
}
