require('dotenv').config();
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const { db } = require('./database');

const app = express();
const port = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-super-secret-key-13579';

// Middleware
app.use(cors({
  origin: '*', // For development flexibility
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', database: db ? 'Connected' : 'Offline' });
});

// Create HTTP server
const server = http.createServer(app);

// Create WebSocket server
const wss = new WebSocket.Server({ server });

// Map to store connected clients by userId: userId -> Set of WS connections
const clients = new Map();

// Helper to register a client with a userId
function registerClient(userId, ws) {
  if (!clients.has(userId)) {
    clients.set(userId, new Set());
  }
  clients.get(userId).add(ws);
  ws.userId = userId;
  console.log(`WebSocket client authenticated for user ID ${userId}. Total active connections for user: ${clients.get(userId).size}`);
}

// Helper to remove a client connection
function unregisterClient(ws) {
  if (ws.userId && clients.has(ws.userId)) {
    const userClients = clients.get(ws.userId);
    userClients.delete(ws);
    if (userClients.size === 0) {
      clients.delete(ws.userId);
    }
    console.log(`WebSocket client disconnected for user ID ${ws.userId}.`);
  }
}

wss.on('connection', (ws) => {
  console.log('New WebSocket connection established. Waiting for authentication...');

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);

      if (data.type === 'authenticate') {
        const token = data.token;
        if (!token) {
          ws.send(JSON.stringify({ error: 'Authentication failed: No token provided.' }));
          return;
        }

        jwt.verify(token, JWT_SECRET, (err, decoded) => {
          if (err) {
            ws.send(JSON.stringify({ error: 'Authentication failed: Invalid token.' }));
            ws.close();
            return;
          }

          // Successfully authenticated
          const userId = decoded.id;
          registerClient(userId, ws);
          ws.send(JSON.stringify({ type: 'authenticated', message: 'WebSocket subscription active.' }));
        });
      }
    } catch (err) {
      console.error('Error handling WebSocket message:', err);
      ws.send(JSON.stringify({ error: 'Invalid message payload.' }));
    }
  });

  ws.on('close', () => {
    unregisterClient(ws);
  });

  ws.on('error', (err) => {
    console.error('WebSocket connection error:', err);
    unregisterClient(ws);
  });
});

// Define the global broadcast helper on the Express app
app.set('broadcast', (userId, action, data) => {
  if (clients.has(userId)) {
    const messagePayload = JSON.stringify({ action, data });
    console.log(`Broadcasting action "${action}" to user ID ${userId} across ${clients.get(userId).size} connections`);
    clients.get(userId).forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(messagePayload);
      }
    });
  }
});

// Start Server
server.listen(port, () => {
  console.log(`Express and WebSocket server running on port ${port}`);
});
