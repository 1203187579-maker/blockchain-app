import { WebSocketServer, WebSocket } from 'ws';
import { createServer } from 'http';

interface MeetingRoom {
  id: string;
  participants: Map<string, WebSocket>;
  createdAt: Date;
}

interface ParticipantInfo {
  userId: string;
  username: string;
  roomId: string;
  ws: WebSocket;
}

class MeetingSignalingServer {
  private rooms: Map<string, MeetingRoom> = new Map();
  private participants: Map<WebSocket, ParticipantInfo> = new Map();
  private wss: WebSocketServer | null = null;

  start(port: number = 9092) {
    const server = createServer();
    this.wss = new WebSocketServer({ server, path: '/ws/meeting' });

    this.wss.on('connection', (ws: WebSocket) => {
      console.log('[MeetingSignaling] New connection');

      ws.on('message', (data: Buffer) => {
        try {
          const message = JSON.parse(data.toString());
          this.handleMessage(ws, message);
        } catch (error) {
          console.error('[MeetingSignaling] Parse error:', error);
        }
      });

      ws.on('close', () => {
        this.handleDisconnect(ws);
      });

      ws.on('error', (error) => {
        console.error('[MeetingSignaling] WebSocket error:', error);
        this.handleDisconnect(ws);
      });
    });

    server.listen(port, '0.0.0.0', () => {
      console.log(`[MeetingSignaling] Server started on port ${port}`);
    });
  }

  private handleMessage(ws: WebSocket, message: any) {
    const { type, roomId, userId, username, targetUserId, sdp, candidate } = message;

    switch (type) {
      case 'join':
        this.handleJoin(ws, roomId, userId, username);
        break;

      case 'leave':
        this.handleLeave(ws);
        break;

      case 'offer':
      case 'answer':
      case 'ice-candidate':
        this.relayMessage(ws, type, { sdp, candidate, targetUserId });
        break;

      case 'mute':
      case 'unmute':
        this.broadcastToRoom(ws, { type, userId }, false);
        break;

      default:
        console.log('[MeetingSignaling] Unknown message type:', type);
    }
  }

  private handleJoin(ws: WebSocket, roomId: string, userId: string, username: string) {
    if (!roomId || !userId) {
      ws.send(JSON.stringify({ type: 'error', message: 'Missing roomId or userId' }));
      return;
    }

    // 获取或创建房间
    let room = this.rooms.get(roomId);
    if (!room) {
      room = { id: roomId, participants: new Map(), createdAt: new Date() };
      this.rooms.set(roomId, room);
    }

    // 添加参与者
    room.participants.set(userId, ws);
    this.participants.set(ws, { userId, username, roomId, ws });

    // 通知房间内其他人有新参与者加入
    this.broadcastToRoom(ws, {
      type: 'user-joined',
      userId,
      username,
      participantCount: room.participants.size,
    }, false);

    // 发送当前房间参与者列表给新加入者
    const existingParticipants: string[] = [];
    room.participants.forEach((_, uid) => {
      if (uid !== userId) {
        existingParticipants.push(uid);
      }
    });

    ws.send(JSON.stringify({
      type: 'joined',
      roomId,
      userId,
      participants: existingParticipants,
      participantCount: room.participants.size,
    }));

    console.log(`[MeetingSignaling] User ${username} joined room ${roomId}. Total: ${room.participants.size}`);
  }

  private handleLeave(ws: WebSocket) {
    const info = this.participants.get(ws);
    if (!info) return;

    const { roomId, userId, username } = info;
    const room = this.rooms.get(roomId);

    if (room) {
      room.participants.delete(userId);
      
      // 通知房间内其他人
      this.broadcastToRoom(ws, {
        type: 'user-left',
        userId,
        username,
        participantCount: room.participants.size,
      }, false);

      // 如果房间空了，删除房间
      if (room.participants.size === 0) {
        this.rooms.delete(roomId);
        console.log(`[MeetingSignaling] Room ${roomId} deleted (empty)`);
      }
    }

    this.participants.delete(ws);
    console.log(`[MeetingSignaling] User ${username} left room ${roomId}`);
  }

  private handleDisconnect(ws: WebSocket) {
    this.handleLeave(ws);
  }

  private relayMessage(ws: WebSocket, type: string, data: any) {
    const info = this.participants.get(ws);
    if (!info) return;

    const { roomId, userId } = info;
    const { targetUserId, sdp, candidate } = data;

    if (targetUserId) {
      // 点对点消息
      const room = this.rooms.get(roomId);
      if (room) {
        const targetWs = room.participants.get(targetUserId);
        if (targetWs && targetWs.readyState === WebSocket.OPEN) {
          targetWs.send(JSON.stringify({ type, sdp, candidate, fromUserId: userId }));
        }
      }
    } else {
      // 广播给房间内所有人
      this.broadcastToRoom(ws, { type, sdp, candidate, fromUserId: userId }, false);
    }
  }

  private broadcastToRoom(ws: WebSocket, message: any, includeSender = true) {
    const info = this.participants.get(ws);
    if (!info) return;

    const room = this.rooms.get(info.roomId);
    if (!room) return;

    const data = JSON.stringify(message);
    room.participants.forEach((participantWs, userId) => {
      if (includeSender || participantWs !== ws) {
        if (participantWs.readyState === WebSocket.OPEN) {
          participantWs.send(data);
        }
      }
    });
  }
}

// 单例
const signalingServer = new MeetingSignalingServer();

export default signalingServer;
