const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

const activeConnections = new Set();
let globalStats = {
  visitors: 0,
  activeUsers: 0,
  requestsHandled: 0
};

app.get('/api/health', (req, res) => {
  try {
    globalStats.requestsHandled++;
    res.status(200).json({
      status: 'healthy',
      mode: 'global-free',
      timestamp: new Date().toISOString(),
      stats: globalStats
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

app.post('/api/action', (req, res) => {
  try {
    globalStats.requestsHandled++;
    const { message } = req.body;
    const responsePayload = {
      success: true,
      echo: message || 'No message provided',
      serverTime: new Date().toISOString()
    };
    io.emit('server-broadcast', { type: 'ACTION', data: responsePayload });
    res.status(200).json(responsePayload);
  } catch (error) {
    console.error('Action endpoint error:', error);
    res.status(500).json({ success: false, message: 'Failed to process action' });
  }
});

io.on('connection', (socket) => {
  try {
    activeConnections.add(socket.id);
    globalStats.visitors++;
    globalStats.activeUsers = activeConnections.size;

    io.emit('stats-update', globalStats);

    socket.on('client-message', (data) => {
      try {
        globalStats.requestsHandled++;
        io.emit('server-broadcast', {
          sender: socket.id.substring(0, 6),
          message: data.message || '',
          timestamp: new Date().toLocaleTimeString()
        });
      } catch (err) {
        console.error('Socket message handling error:', err);
      }
    });

    socket.on('disconnect', () => {
      try {
        activeConnections.delete(socket.id);
        globalStats.activeUsers = activeConnections.size;
        io.emit('stats-update', globalStats);
      } catch (err) {
        console.error('Socket disconnect error:', err);
      }
    });
  } catch (error) {
    console.error('Socket connection error:', error);
  }
});

app.get('*', (req, res) => {
  try {
    res.sendFile(path.join(__dirname, 'index.html'));
  } catch (error) {
    console.error('Static routing error:', error);
    res.status(404).send('Page not found');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Global application successfully running on port ${PORT}`);
});