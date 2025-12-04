import WebSocket, { WebSocketServer } from 'ws';

const PORT = 8080;
const wss = new WebSocketServer({ port: PORT });

interface Client {
  ws: WebSocket;
  id: string;
}

const clients = new Map<string, Client>();

wss.on('connection', (ws: WebSocket) => {
  let clientId: string | null = null;

  console.log('New client connected');

  ws.on('message', (data: string) => {
    try {
      const message = JSON.parse(data.toString()) as any;
      
      switch (message.type) {
        case 'register':
          clientId = message.id as string;
          clients.set(clientId, { ws, id: clientId });
          console.log(`Client registered: ${clientId}`);
          ws.send(JSON.stringify({ type: 'registered', id: clientId }));
          break;

        case 'offer':
        case 'answer':
        case 'ice-candidate':
          // Forward message to target peer
          if (!clientId) {
            ws.send(JSON.stringify({ type: 'error', message: 'Not registered' }));
            break;
          }
          const targetClient = clients.get(message.to);
          if (targetClient) {
            targetClient.ws.send(JSON.stringify({
              ...message,
              from: clientId
            }));
            console.log(`Forwarded ${message.type} from ${clientId} to ${message.to}`);
          } else {
            ws.send(JSON.stringify({ 
              type: 'error', 
              message: `Peer ${message.to} not found` 
            }));
          }
          break;

        default:
          console.log('Unknown message type:', message.type);
      }
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  });

  ws.on('close', () => {
    if (clientId) {
      clients.delete(clientId);
      console.log(`Client disconnected: ${clientId}`);
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

console.log(`Signaling server running on ws://localhost:${PORT}`);
