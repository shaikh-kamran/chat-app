# Chat App

A basic real-time group chat application built with React + Vite on the frontend and Node.js + TypeScript with Socket.IO on the backend.

## Features

- Automatically connects when the browser loads
- Every user joins the same shared group chat
- Generates a random user id per browser and stores it locally
- Sends and receives messages in real time with Socket.IO
- Shows simple system messages when users join or leave

## Tech Stack

- Frontend: React, Vite, TypeScript, Socket.IO Client
- Backend: Node.js, Express, TypeScript, Socket.IO

## Project Structure

```text
websocket-project/
├── client/   # React + Vite app
├── server/   # Node + TypeScript Socket.IO server
└── package.json
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the backend server

```bash
npm run dev:server
```

The server runs on `http://localhost:3001`.

### 3. Start the frontend app

In another terminal:

```bash
npm run dev:client
```

The frontend runs on `http://localhost:5173`.

## Build

To create production builds for both client and server:

```bash
npm run build
```

## How It Works

- When the app loads, the frontend generates a random user id and saves it in `localStorage`
- The client immediately connects to the Socket.IO server
- The server shares chat history and broadcasts new messages to everyone
- All connected users participate in the same group chat session

## Notes

- This is a simple demo app with in-memory message storage
- Restarting the server clears chat history
- CORS is configured for the local Vite frontend at `http://localhost:5173`
