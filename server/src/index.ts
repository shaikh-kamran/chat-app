import cors from 'cors';
import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';

type ChatMessage = {
  id: string;
  userId: string;
  text: string;
  createdAt: string;
  system?: boolean;
};

const app = express();
app.use(
  cors({
    origin: 'http://localhost:5173'
  })
);

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173'
  }
});

const messageHistory: ChatMessage[] = [];

function createMessage({
  userId,
  text,
  system = false
}: {
  userId: string;
  text: string;
  system?: boolean;
}): ChatMessage {
  return {
    id: crypto.randomUUID(),
    userId,
    text,
    createdAt: new Date().toISOString(),
    system
  };
}

app.get('/health', (_request, response) => {
  response.json({ ok: true });
});

io.on('connection', (socket) => {
  socket.on('join-chat', ({ userId }: { userId: string }) => {
    socket.data.userId = userId;
    socket.emit('chat-history', messageHistory);

    const joinedMessage = createMessage({
      userId: 'system',
      text: `${userId} joined the chat`,
      system: true
    });

    messageHistory.push(joinedMessage);
    io.emit('chat-message', joinedMessage);
  });

  socket.on('chat-message', ({ userId, text }: { userId: string; text: string }) => {
    const nextMessage = createMessage({
      userId,
      text
    });

    messageHistory.push(nextMessage);
    io.emit('chat-message', nextMessage);
  });

  socket.on('disconnect', () => {
    const userId = socket.data.userId as string | undefined;
    if (!userId) {
      return;
    }

    const leftMessage = createMessage({
      userId: 'system',
      text: `${userId} left the chat`,
      system: true
    });

    messageHistory.push(leftMessage);
    io.emit('chat-message', leftMessage);
  });
});

const PORT = 3001;

httpServer.listen(PORT, () => {
  console.log(`Socket.IO server listening on http://localhost:${PORT}`);
});
