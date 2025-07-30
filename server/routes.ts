import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time features
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Store active rooms and users
  const activeRooms = new Map<string, Set<WebSocket>>();
  const userSockets = new Map<string, { ws: WebSocket; userId: string; roomId?: string }>();

  wss.on('connection', (ws: WebSocket) => {
    console.log('New WebSocket connection');

    ws.on('message', (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        handleWebSocketMessage(ws, message);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      // Clean up user from rooms when they disconnect
      for (const [socketId, userData] of Array.from(userSockets.entries())) {
        if (userData.ws === ws) {
          if (userData.roomId) {
            leaveRoom(userData.userId, userData.roomId);
          }
          userSockets.delete(socketId);
          break;
        }
      }
    });
  });

  function handleWebSocketMessage(ws: WebSocket, message: any) {
    switch (message.type) {
      case 'join-room':
        joinRoom(ws, message.userId, message.roomId);
        break;
      case 'leave-room':
        leaveRoom(message.userId, message.roomId);
        break;
      case 'offer':
      case 'answer':
      case 'ice-candidate':
        forwardSignalingMessage(message);
        break;
      default:
        console.log('Unknown message type:', message.type);
    }
  }

  function joinRoom(ws: WebSocket, userId: string, roomId: string) {
    if (!activeRooms.has(roomId)) {
      activeRooms.set(roomId, new Set());
    }

    const room = activeRooms.get(roomId)!;
    room.add(ws);

    // Store user socket mapping
    userSockets.set(userId, { ws, userId, roomId });

    // Notify other users in the room
    broadcastToRoom(roomId, {
      type: 'user-joined',
      userId: userId
    }, ws);

    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'joined-room',
        roomId: roomId,
        users: Array.from(userSockets.values())
          .filter(user => user.roomId === roomId && user.userId !== userId)
          .map(user => user.userId)
      }));
    }
  }

  function leaveRoom(userId: string, roomId: string) {
    const userData = userSockets.get(userId);
    if (!userData) return;

    const room = activeRooms.get(roomId);
    if (room) {
      room.delete(userData.ws);
      
      // If room is empty, clean it up
      if (room.size === 0) {
        activeRooms.delete(roomId);
      } else {
        // Notify other users
        broadcastToRoom(roomId, {
          type: 'user-left',
          userId: userId
        });
      }
    }

    // Update user data
    userData.roomId = undefined;
  }

  function broadcastToRoom(roomId: string, message: any, exclude?: WebSocket) {
    const room = activeRooms.get(roomId);
    if (!room) return;

    const messageStr = JSON.stringify(message);
    for (const ws of Array.from(room)) {
      if (ws !== exclude && ws.readyState === WebSocket.OPEN) {
        ws.send(messageStr);
      }
    }
  }

  function forwardSignalingMessage(message: any) {
    const targetUser = userSockets.get(message.targetUserId);
    if (targetUser && targetUser.ws.readyState === WebSocket.OPEN) {
      targetUser.ws.send(JSON.stringify({
        ...message,
        fromUserId: message.userId || message.fromUserId
      }));
    }
  }

  // REST API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // User routes
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const user = await storage.createUser(req.body);
      res.status(201).json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  // Event routes
  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getAllEvents();
      res.json(events);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.post("/api/events", async (req, res) => {
    try {
      const event = await storage.createEvent(req.body);
      res.status(201).json(event);
    } catch (error) {
      res.status(500).json({ message: "Failed to create event" });
    }
  });

  app.post("/api/events/:id/register", async (req, res) => {
    try {
      const { userId } = req.body;
      const event = await storage.registerForEvent(req.params.id, userId);
      res.json(event);
    } catch (error) {
      res.status(500).json({ message: "Failed to register for event" });
    }
  });

  // Study room routes
  app.get("/api/study-rooms", async (req, res) => {
    try {
      const rooms = await storage.getAllStudyRooms();
      res.json(rooms);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch study rooms" });
    }
  });

  app.post("/api/study-rooms", async (req, res) => {
    try {
      const room = await storage.createStudyRoom(req.body);
      res.status(201).json(room);
    } catch (error) {
      res.status(500).json({ message: "Failed to create study room" });
    }
  });

  // Study group routes
  app.get("/api/study-groups", async (req, res) => {
    try {
      const groups = await storage.getAllStudyGroups();
      res.json(groups);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch study groups" });
    }
  });

  app.post("/api/study-groups", async (req, res) => {
    try {
      const group = await storage.createStudyGroup(req.body);
      res.status(201).json(group);
    } catch (error) {
      res.status(500).json({ message: "Failed to create study group" });
    }
  });

  // Tutor routes
  app.get("/api/tutors", async (req, res) => {
    try {
      const tutors = await storage.getAllTutors();
      res.json(tutors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tutors" });
    }
  });

  app.post("/api/tutors", async (req, res) => {
    try {
      const tutor = await storage.createTutor(req.body);
      res.status(201).json(tutor);
    } catch (error) {
      res.status(500).json({ message: "Failed to register tutor" });
    }
  });

  // Tutoring session routes
  app.post("/api/tutoring-sessions", async (req, res) => {
    try {
      const session = await storage.createTutoringSession(req.body);
      res.status(201).json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to create tutoring session" });
    }
  });

  return httpServer;
}
