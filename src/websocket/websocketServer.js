const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');

class WebSocketServer {
  constructor(server) {
    this.wss = new WebSocket.Server({ server });
    this.clients = new Map(); // Map of pollId -> Set of WebSocket connections
    this.setupWebSocket();
  }

  setupWebSocket() {
    this.wss.on('connection', (ws, req) => {
      console.log('New WebSocket connection established');

      // Handle authentication
      const token = this.extractTokenFromUrl(req.url);
      if (!token) {
        ws.close(1008, 'Authentication required');
        return;
      }

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        ws.userId = decoded.userId;
        ws.isAuthenticated = true;
      } catch (error) {
        ws.close(1008, 'Invalid token');
        return;
      }

      ws.on('message', async (message) => {
        try {
          const data = JSON.parse(message);
          await this.handleMessage(ws, data);
        } catch (error) {
          console.error('Error handling WebSocket message:', error);
          ws.send(JSON.stringify({
            type: 'error',
            message: 'Invalid message format'
          }));
        }
      });

      ws.on('close', () => {
        this.removeClientFromAllPolls(ws);
        console.log('WebSocket connection closed');
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.removeClientFromAllPolls(ws);
      });
    });
  }

  extractTokenFromUrl(url) {
    const urlObj = new URL(url, 'http://localhost');
    return urlObj.searchParams.get('token');
  }

  async handleMessage(ws, data) {
    if (!ws.isAuthenticated) {
      ws.send(JSON.stringify({
        type: 'error',
        message: 'Not authenticated'
      }));
      return;
    }

    switch (data.type) {
      case 'subscribe':
        await this.handleSubscribe(ws, data.pollId);
        break;
      case 'unsubscribe':
        this.handleUnsubscribe(ws, data.pollId);
        break;
      default:
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Unknown message type'
        }));
    }
  }

  async handleSubscribe(ws, pollId) {
    if (!pollId) {
      ws.send(JSON.stringify({
        type: 'error',
        message: 'Poll ID is required for subscription'
      }));
      return;
    }

    // Verify poll exists and is published
    const poll = await prisma.poll.findUnique({
      where: { id: pollId },
      select: { id: true, isPublished: true }
    });

    if (!poll) {
      ws.send(JSON.stringify({
        type: 'error',
        message: 'Poll not found'
      }));
      return;
    }

    if (!poll.isPublished) {
      ws.send(JSON.stringify({
        type: 'error',
        message: 'Cannot subscribe to unpublished poll'
      }));
      return;
    }

    // Add client to poll subscription
    if (!this.clients.has(pollId)) {
      this.clients.set(pollId, new Set());
    }
    this.clients.get(pollId).add(ws);

    // Send current poll results
    const results = await this.getPollResults(pollId);
    ws.send(JSON.stringify({
      type: 'poll_results',
      pollId,
      results
    }));

    console.log(`Client subscribed to poll ${pollId}`);
  }

  handleUnsubscribe(ws, pollId) {
    if (this.clients.has(pollId)) {
      this.clients.get(pollId).delete(ws);
      if (this.clients.get(pollId).size === 0) {
        this.clients.delete(pollId);
      }
    }
    console.log(`Client unsubscribed from poll ${pollId}`);
  }

  removeClientFromAllPolls(ws) {
    for (const [pollId, clients] of this.clients.entries()) {
      if (clients.has(ws)) {
        clients.delete(ws);
        if (clients.size === 0) {
          this.clients.delete(pollId);
        }
      }
    }
  }

  async getPollResults(pollId) {
    const pollResults = await prisma.pollOption.findMany({
      where: { pollId },
      include: {
        _count: {
          select: {
            votes: true
          }
        }
      }
    });

    return pollResults.map(option => ({
      id: option.id,
      text: option.text,
      voteCount: option._count.votes
    }));
  }

  async broadcastPollUpdate(pollId) {
    if (!this.clients.has(pollId)) {
      return;
    }

    const results = await this.getPollResults(pollId);
    const message = JSON.stringify({
      type: 'poll_update',
      pollId,
      results,
      timestamp: new Date().toISOString()
    });

    const clients = this.clients.get(pollId);
    clients.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
      }
    });

    console.log(`Broadcasted poll update for poll ${pollId} to ${clients.size} clients`);
  }

  getStats() {
    const stats = {};
    for (const [pollId, clients] of this.clients.entries()) {
      stats[pollId] = clients.size;
    }
    return stats;
  }
}

module.exports = WebSocketServer;
