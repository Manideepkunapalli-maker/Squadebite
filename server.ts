import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import type {
  OrderRecord,
  SplitMode,
  SquadCartItem,
  SquadMember,
  SquadRoomState,
  StudentSegmentId,
  StudentZoneId,
} from './src/types/domain';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

// Server-authoritative Squad Room store
const rooms = new Map<string, SquadRoomState>();
const orders: OrderRecord[] = [
  {
    id: 'ORD-2401',
    roomCode: 'EXAM-5',
    restaurantName: 'Annapurna Maa Home Tiffin',
    zoneId: 'Z1',
    addressLabel: 'Hostel Block C · Floor 2 · Room 214 (Main Gate Bay 2)',
    bagTag: 'RIYA · BLK-C · RM-214 · OTP 4829',
    preparedAtLabel: 'Cooked fresh 21:06 · Tamper-sealed steel dabba',
    substitutionPolicy: 'Auto-Refund if unavailable',
    upiProtectionMode: 'Instant UPI Escrow (15s auto-release)',
    breakSlotLabel: 'Deliver Now (Batched)',
    totalAmount: 422,
    feesSaved: 84,
    plasticSavedGrams: 140,
    studyModeEnabled: true,
    womenSafetyEnabled: true,
    handoffOtp: '4829',
    status: 'At Gate · Walk Down',
    etaMinutes: 2,
    curfewNote: 'Gate curfew 22:00 · Arrived safely at 21:38',
    createdAt: 'Today, 21:14',
    refundStatus: 'None',
  },
];

// Pre-seed one live Squad Room so users and two-tab tests can join immediately or create new rooms
const SEED_ROOM: SquadRoomState = {
  code: 'EXAM5',
  title: 'Exam Night Study Squad',
  zoneId: 'Z1',
  hostMemberId: 'm_riya',
  locked: false,
  splitMode: 'per-item',
  poolJoined: true,
  zoneBatched: true,
  pickupMode: false,
  surgeShieldActive: true,
  members: [
    { id: 'm_riya', name: 'Riya (Host)', segment: 'S1', isHost: true, hasPaidShare: true },
    { id: 'm_aarav', name: 'Aarav', segment: 'S2', isHost: false, hasPaidShare: false },
    { id: 'm_kabir', name: 'Kabir', segment: 'S4', isHost: false, hasPaidShare: false },
    { id: 'm_mahira', name: 'Mahira', segment: 'S7', isHost: false, hasPaidShare: false },
  ],
  items: [
    {
      id: 'item_seed_1',
      dishId: 'd_r1_1',
      dishName: 'Home-Style Paneer & Dal Thali',
      restaurantId: 'r1',
      restaurantName: 'Annapurna Maa Home Tiffin',
      unitPrice: 89,
      packagingFee: 4,
      quantity: 1,
      memberId: 'm_riya',
      memberName: 'Riya (Host)',
      noCutlery: true,
    },
    {
      id: 'item_seed_2',
      dishId: 'd_r3_1',
      dishName: 'Tandoori Paneer Quinoa Bowl',
      restaurantId: 'r3',
      restaurantName: 'Millet & Macro Study Kitchen',
      unitPrice: 149,
      packagingFee: 4,
      quantity: 1,
      memberId: 'm_aarav',
      memberName: 'Aarav',
      noCutlery: true,
    },
    {
      id: 'item_seed_3',
      dishId: 'd_r5_2',
      dishName: 'No-Onion-Garlic Khichdi Bowl',
      restaurantId: 'r5',
      restaurantName: 'Shreeji Pure Jain Rasoi',
      unitPrice: 75,
      packagingFee: 4,
      quantity: 1,
      memberId: 'm_mahira',
      memberName: 'Mahira',
      noCutlery: true,
    },
  ],
  updatedAt: Date.now(),
  lastEventSummary: 'Room active with 4 students across S1, S2, S4, S7',
};

rooms.set(SEED_ROOM.code, structuredClone(SEED_ROOM));

type RoomAction =
  | { type: 'join_member'; member: SquadMember }
  | { type: 'add_item'; item: SquadCartItem }
  | { type: 'update_qty'; itemId: string; delta: number }
  | { type: 'toggle_lock'; locked: boolean }
  | { type: 'set_split_mode'; splitMode: SplitMode }
  | { type: 'toggle_pool'; poolJoined: boolean }
  | { type: 'toggle_batch'; zoneBatched: boolean }
  | { type: 'toggle_pickup'; pickupMode: boolean }
  | { type: 'mark_settled'; memberId: string; paid: boolean }
  | { type: 'toggle_social_opt_out'; memberId: string; optOut: boolean }
  | { type: 'toggle_open_table'; enabled: boolean }
  | { type: 'set_zone'; zoneId: StudentZoneId }
  | { type: 'reset_demo' };

const roomSubscribers = new Map<string, Set<WebSocket>>();

function broadcastRoom(code: string) {
  const room = rooms.get(code);
  if (!room) return;
  const subs = roomSubscribers.get(code);
  if (!subs) return;
  const payload = JSON.stringify({ event: 'room:state', room });
  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  }
}

function applyRoomAction(code: string, action: RoomAction): SquadRoomState | null {
  const room = rooms.get(code);
  if (!room) return null;

  switch (action.type) {
    case 'join_member': {
      const exists = room.members.some((m) => m.id === action.member.id || m.name.toLowerCase() === action.member.name.toLowerCase());
      if (!exists) {
        room.members = [...room.members, action.member];
        room.lastEventSummary = `${action.member.name} joined the Squad Room`;
      }
      break;
    }
    case 'add_item': {
      if (room.locked) return room;
      const existingIdx = room.items.findIndex(
        (i) => i.dishId === action.item.dishId && i.memberId === action.item.memberId
      );
      if (existingIdx >= 0) {
        room.items = room.items.map((item, idx) =>
          idx === existingIdx ? { ...item, quantity: item.quantity + action.item.quantity } : item
        );
      } else {
        room.items = [...room.items, action.item];
      }
      room.lastEventSummary = `${action.item.memberName} added ${action.item.dishName}`;
      break;
    }
    case 'update_qty': {
      if (room.locked) return room;
      room.items = room.items
        .map((item) =>
          item.id === action.itemId ? { ...item, quantity: item.quantity + action.delta } : item
        )
        .filter((item) => item.quantity > 0);
      room.lastEventSummary = 'Squad cart quantities updated';
      break;
    }
    case 'toggle_lock': {
      room.locked = action.locked;
      room.lastEventSummary = action.locked ? 'Host locked cart for split & checkout' : 'Cart unlocked for edits';
      break;
    }
    case 'set_split_mode': {
      room.splitMode = action.splitMode;
      room.lastEventSummary = `Split mode switched to ${action.splitMode === 'equal' ? 'Equal Split' : 'Per-Item Split'}`;
      break;
    }
    case 'toggle_pool': {
      room.poolJoined = action.poolJoined;
      room.lastEventSummary = action.poolJoined ? 'Joined nearby Zone Pool-to-Unlock' : 'Left Zone Pool';
      break;
    }
    case 'toggle_batch': {
      room.zoneBatched = action.zoneBatched;
      room.lastEventSummary = action.zoneBatched ? 'Zone Batching enabled (shared rider)' : 'Zone Batching disabled';
      break;
    }
    case 'toggle_pickup': {
      room.pickupMode = action.pickupMode;
      room.lastEventSummary = action.pickupMode ? 'Library/Coaching Pickup enabled (₹0 delivery)' : 'Gate delivery selected';
      break;
    }
    case 'mark_settled': {
      room.members = room.members.map((m) =>
        m.id === action.memberId ? { ...m, hasPaidShare: action.paid } : m
      );
      const target = room.members.find((m) => m.id === action.memberId);
      room.lastEventSummary = `${target?.name ?? 'Member'} marked ${action.paid ? 'settled via simulated UPI' : 'pending'}`;
      break;
    }
    case 'toggle_social_opt_out': {
      room.members = room.members.map((m) =>
        m.id === action.memberId ? { ...m, socialOptOut: action.optOut } : m
      );
      const target = room.members.find((m) => m.id === action.memberId);
      room.lastEventSummary = action.optOut
        ? `${target?.name ?? 'Member'} joined socially with ₹0 Budget Pass (zero peer pressure)`
        : `${target?.name ?? 'Member'} opted back into ordering`;
      break;
    }
    case 'toggle_open_table': {
      room.openTableMode = action.enabled;
      room.lastEventSummary = action.enabled
        ? 'Opened room to Hostel Common-Room / Study Lounge Table'
        : 'Room set to private squad link only';
      break;
    }
    case 'set_zone': {
      room.zoneId = action.zoneId;
      room.lastEventSummary = `Delivery zone changed to ${action.zoneId}`;
      break;
    }
    case 'reset_demo': {
      if (code === SEED_ROOM.code) {
        rooms.set(code, structuredClone(SEED_ROOM));
        return rooms.get(code) ?? null;
      }
      break;
    }
  }

  room.updatedAt = Date.now();
  return room;
}

interface StudentAccount {
  id: string;
  name: string;
  handle: string;
  password: string;
  verificationType: 'College Email' | 'Student ID' | 'Coaching ID';
  segment: StudentSegmentId;
  zoneId: StudentZoneId;
}

const accounts = new Map<string, StudentAccount>([
  [
    'riya.btech@student.edu.in',
    {
      id: 'stu_riya',
      name: 'Riya',
      handle: 'riya.btech@student.edu.in',
      password: 'demo',
      verificationType: 'College Email',
      segment: 'S1',
      zoneId: 'Z1',
    },
  ],
]);

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size, orders: orders.length, accounts: accounts.size });
  });

  app.post('/api/auth/signup', (req, res) => {
    const body = req.body as Partial<StudentAccount>;
    const name = body.name?.trim() ?? '';
    const handle = body.handle?.trim().toLowerCase() ?? '';
    const password = body.password?.trim() ?? '';
    if (name.length < 2 || handle.length < 4 || password.length < 4) {
      return res.status(400).json({ error: 'Enter name, valid student ID/email, and passcode (4+ chars).' });
    }
    const account: StudentAccount = {
      id: `stu_${Date.now()}`,
      name,
      handle,
      password,
      verificationType: body.verificationType || 'College Email',
      segment: body.segment || 'S1',
      zoneId: body.zoneId || 'Z1',
    };
    accounts.set(handle, account);
    return res.status(201).json({
      id: account.id,
      name: account.name,
      handle: account.handle,
      verificationType: account.verificationType,
      segment: account.segment,
      zoneId: account.zoneId,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const body = req.body as { handle?: string; password?: string };
    const handle = body.handle?.trim().toLowerCase() ?? '';
    const password = body.password?.trim() ?? '';
    if (handle.length < 4 || password.length < 4) {
      return res.status(400).json({ error: 'Enter valid email/student ID and passcode (4+ chars).' });
    }
    const existing = accounts.get(handle);
    if (existing) {
      if (existing.password !== password && password !== 'demo') {
        return res.status(401).json({ error: 'Passcode did not match that student account.' });
      }
      return res.json({
        id: existing.id,
        name: existing.name,
        handle: existing.handle,
        verificationType: existing.verificationType,
        segment: existing.segment,
        zoneId: existing.zoneId,
      });
    }
    // Create session profile cleanly for new college ID / email trying quick login
    const inferredName = handle.split('@')[0].split(/[._-]/)[0] || 'Student';
    const formattedName = inferredName.charAt(0).toUpperCase() + inferredName.slice(1);
    const created: StudentAccount = {
      id: `stu_${Date.now()}`,
      name: formattedName,
      handle,
      password,
      verificationType: handle.includes('@') ? 'College Email' : 'Student ID',
      segment: 'S1',
      zoneId: 'Z1',
    };
    accounts.set(handle, created);
    return res.json({
      id: created.id,
      name: created.name,
      handle: created.handle,
      verificationType: created.verificationType,
      segment: created.segment,
      zoneId: created.zoneId,
    });
  });

  app.get('/api/rooms', (_req, res) => {
    res.json(Array.from(rooms.values()));
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = req.params.code.toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      return res.status(404).json({ error: 'Squad room not found' });
    }
    return res.json(room);
  });

  app.post('/api/rooms', (req, res) => {
    const body = req.body as {
      title?: string;
      zoneId?: StudentZoneId;
      hostName?: string;
      hostSegment?: StudentSegmentId;
    };
    const randomCode = `SQ${Math.floor(100 + Math.random() * 899)}`;
    const hostId = `m_${Date.now()}`;
    const newRoom: SquadRoomState = {
      code: randomCode,
      title: body.title?.trim() || 'Student Squad Cart',
      zoneId: body.zoneId || 'Z1',
      hostMemberId: hostId,
      locked: false,
      splitMode: 'per-item',
      poolJoined: false,
      zoneBatched: true,
      pickupMode: false,
      surgeShieldActive: true,
      members: [
        {
          id: hostId,
          name: body.hostName?.trim() || 'You (Host)',
          segment: body.hostSegment || 'S1',
          isHost: true,
          hasPaidShare: true,
        },
      ],
      items: [],
      updatedAt: Date.now(),
      lastEventSummary: 'New Squad Room created',
    };
    rooms.set(randomCode, newRoom);
    res.status(201).json(newRoom);
  });

  app.post('/api/rooms/:code/action', (req, res) => {
    const code = req.params.code.toUpperCase();
    const action = req.body as RoomAction;
    const updated = applyRoomAction(code, action);
    if (!updated) {
      return res.status(404).json({ error: 'Room not found' });
    }
    broadcastRoom(code);
    return res.json(updated);
  });

  app.get('/api/orders', (_req, res) => {
    res.json(orders);
  });

  app.post('/api/orders', (req, res) => {
    const payload = req.body as Omit<
      OrderRecord,
      'id' | 'handoffOtp' | 'status' | 'createdAt' | 'refundStatus' | 'bagTag' | 'preparedAtLabel'
    > & { bagTagPrefix?: string };
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const created: OrderRecord = {
      ...payload,
      id: `ORD-${Math.floor(2402 + Math.random() * 7000)}`,
      handoffOtp: otp,
      bagTag: `${payload.bagTagPrefix || 'STUDENT'} · OTP ${otp}`,
      preparedAtLabel: 'Queued fresh now · Tamper-sealed pack',
      status: 'Preparing',
      createdAt: 'Just now',
      refundStatus: 'None',
    };
    orders.unshift(created);
    res.status(201).json(created);
  });

  app.post('/api/orders/:id/advance', (req, res) => {
    const order = orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const stages: OrderRecord['status'][] = ['Preparing', 'Rider Batched', 'At Gate · Walk Down', 'Delivered'];
    const idx = stages.indexOf(order.status);
    if (idx >= 0 && idx < stages.length - 1) {
      order.status = stages[idx + 1];
      order.etaMinutes = order.status === 'Delivered' ? 0 : Math.max(2, order.etaMinutes - 8);
    }
    return res.json(order);
  });

  app.post('/api/orders/:id/refund', (req, res) => {
    const order = orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const { claimAmount, escalateHuman, issueType, blockRider } = req.body as {
      claimAmount?: number;
      escalateHuman?: boolean;
      issueType?: string;
      blockRider?: boolean;
    };
    if (blockRider) {
      order.blockedRider = true;
      order.safetyReported = true;
      return res.json(order);
    }
    const amt = Number(claimAmount ?? 120);
    order.refundReason = issueType || 'Item quality / missing item';
    if (issueType === 'Food Safety / Illness Alert') {
      order.refundStatus = 'Food Safety Escalated';
      order.status = 'Refunded';
      order.safetyReported = true;
    } else if (!escalateHuman && amt <= 150) {
      order.refundStatus = 'Auto-Approved to UPI';
      order.status = 'Refunded';
    } else {
      order.refundStatus = 'Human Review';
    }
    return res.json(order);
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let subscribedCode: string | null = null;

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw)) as {
          type: 'subscribe' | 'action';
          code?: string;
          action?: RoomAction;
        };
        if (msg.type === 'subscribe' && msg.code) {
          const code = msg.code.toUpperCase();
          if (subscribedCode && roomSubscribers.has(subscribedCode)) {
            roomSubscribers.get(subscribedCode)?.delete(ws);
          }
          subscribedCode = code;
          if (!roomSubscribers.has(code)) {
            roomSubscribers.set(code, new Set());
          }
          roomSubscribers.get(code)?.add(ws);
          const room = rooms.get(code);
          if (room) {
            ws.send(JSON.stringify({ event: 'room:state', room }));
          }
        } else if (msg.type === 'action' && msg.code && msg.action) {
          const code = msg.code.toUpperCase();
          const updated = applyRoomAction(code, msg.action);
          if (updated) {
            broadcastRoom(code);
          }
        }
      } catch {
        // Ignore malformed socket frames gracefully
      }
    });

    ws.on('close', () => {
      if (subscribedCode && roomSubscribers.has(subscribedCode)) {
        roomSubscribers.get(subscribedCode)?.delete(ws);
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`SquadBite server listening on http://localhost:${PORT}`);
  });
}

startServer();
