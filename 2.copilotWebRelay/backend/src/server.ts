import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import { CopilotClient, approveAll } from '@github/copilot-sdk';

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer });

const copilotClient = new CopilotClient();

async function main() {
  await copilotClient.start();
  console.log('Copilot client started');

  wss.on('connection', async (ws) => {
    console.log('New WebSocket connection');

    let session: Awaited<ReturnType<typeof copilotClient.createSession>> | null = null;

    try {
      session = await copilotClient.createSession({
        model: 'gpt-5',
        onPermissionRequest: approveAll,
      });

      session.on('assistant.message_delta', (event) => {
        if (ws.readyState === ws.OPEN) {
          ws.send(JSON.stringify({ type: 'delta', content: event.data.deltaContent }));
        }
      });

      session.on('session.idle', () => {
        if (ws.readyState === ws.OPEN) {
          ws.send(JSON.stringify({ type: 'done' }));
        }
      });
    } catch (err) {
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify({ type: 'error', message: String(err) }));
      }
      return;
    }

    ws.on('message', async (data) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.type === 'message' && session) {
          await session.send({ prompt: msg.content });
        }
      } catch (err) {
        if (ws.readyState === ws.OPEN) {
          ws.send(JSON.stringify({ type: 'error', message: String(err) }));
        }
      }
    });

    ws.on('close', async () => {
      console.log('WebSocket connection closed');
      if (session) {
        await session.disconnect();
        session = null;
      }
    });
  });

  httpServer.listen(3001, () => {
    console.log('Server running on http://localhost:3001');
  });
}

main().catch(console.error);
