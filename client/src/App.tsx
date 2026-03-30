import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

type ChatMessage = {
  id: string;
  userId: string;
  text: string;
  createdAt: string;
  system?: boolean;
};

const SERVER_URL = 'http://localhost:3001';
const USER_ID_KEY = 'group-chat-user-id';

function getUserId() {
  const existingUserId = window.localStorage.getItem(USER_ID_KEY);

  if (existingUserId) {
    return existingUserId;
  }

  const randomUserId = `user-${Math.random().toString(36).slice(2, 8)}`;
  window.localStorage.setItem(USER_ID_KEY, randomUserId);
  return randomUserId;
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat([], {
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const userId = useMemo(() => getUserId(), []);

  useEffect(() => {
    const socket = io(SERVER_URL, {
      autoConnect: true
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join-chat', { userId });
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('chat-history', (history: ChatMessage[]) => {
      setMessages(history);
    });

    socket.on('chat-message', (message: ChatMessage) => {
      setMessages((currentMessages) => [...currentMessages, message]);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId]);

  useEffect(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = draft.trim();
    if (!text || !socketRef.current) {
      return;
    }

    socketRef.current.emit('chat-message', {
      userId,
      text
    });
    setDraft('');
  }

  return (
    <main className="app-shell">
      <section className="chat-card">
        <header className="chat-header">
          <div>
            <p className="eyebrow">Socket.IO Group Chat</p>
            <h1>Everyone joins the same room automatically</h1>
          </div>
          <div className={connected ? 'status online' : 'status offline'}>
            {connected ? 'Connected' : 'Connecting...'}
          </div>
        </header>

        <div className="user-pill">You are {userId}</div>

        <div className="messages">
          {messages.length === 0 ? (
            <div className="empty-state">
              No messages yet. Say hello to the room.
            </div>
          ) : (
            messages.map((message) => {
              const isOwnMessage = message.userId === userId;
              return (
                <article
                  className={[
                    'message',
                    isOwnMessage ? 'own-message' : '',
                    message.system ? 'system-message' : ''
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  key={message.id}
                >
                  <div className="message-meta">
                    <span>{message.system ? 'System' : message.userId}</span>
                    <time>{formatTime(message.createdAt)}</time>
                  </div>
                  <p>{message.text}</p>
                </article>
              );
            })
          )}
        </div>

        <form className="composer" onSubmit={handleSubmit}>
          <input
            aria-label="Message"
            autoComplete="off"
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Type a message for everyone..."
            value={draft}
          />
          <button type="submit">Send</button>
        </form>
      </section>
    </main>
  );
}
