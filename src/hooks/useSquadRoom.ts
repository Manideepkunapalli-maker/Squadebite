import { useCallback, useEffect, useRef, useState } from 'react';
import type { SplitMode, SquadCartItem, SquadMember, SquadRoomState, StudentZoneId } from '../types/domain';

export type RoomConnectionStatus = 'connecting' | 'connected' | 'reconnecting';

export function useSquadRoom(roomCode: string) {
  const [room, setRoom] = useState<SquadRoomState | null>(null);
  const [status, setStatus] = useState<RoomConnectionStatus>('connecting');
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);

  const normalizedCode = roomCode.trim().toUpperCase() || 'EXAM5';

  const fetchRoomSnapshot = useCallback(async (code: string) => {
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(code)}`);
      if (!res.ok) {
        setError(`Room "${code}" not found.`);
        return;
      }
      const data = (await res.json()) as SquadRoomState;
      setRoom(data);
      setError(null);
    } catch {
      setError('Unable to load squad room right now.');
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchRoomSnapshot(normalizedCode);

    const connect = () => {
      if (!active) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!active) return;
        setStatus('connected');
        ws.send(JSON.stringify({ type: 'subscribe', code: normalizedCode }));
      };

      ws.onmessage = (event) => {
        if (!active) return;
        try {
          const parsed = JSON.parse(String(event.data)) as { event: string; room?: SquadRoomState };
          if (parsed.event === 'room:state' && parsed.room) {
            setRoom(parsed.room);
            setError(null);
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (!active) return;
        setStatus('reconnecting');
        reconnectTimerRef.current = window.setTimeout(connect, 1200);
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    connect();

    return () => {
      active = false;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [normalizedCode, fetchRoomSnapshot]);

  const dispatchAction = useCallback(
    async (
      action:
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
        | { type: 'reset_demo' }
    ) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'action', code: normalizedCode, action }));
        return;
      }
      // Fallback to REST only when WebSocket is disconnected/reconnecting
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(normalizedCode)}/action`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action),
        });
        if (res.ok) {
          const updated = (await res.json()) as SquadRoomState;
          setRoom(updated);
        }
      } catch {
        // ignore network errors during offline fallback
      }
    },
    [normalizedCode]
  );

  const createNewRoom = useCallback(
    async (payload: {
      title: string;
      zoneId: StudentZoneId;
      hostName: string;
      hostSegment: SquadMember['segment'];
    }): Promise<SquadRoomState | null> => {
      try {
        const res = await fetch('/api/rooms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) return null;
        return (await res.json()) as SquadRoomState;
      } catch {
        return null;
      }
    },
    []
  );

  return {
    room,
    status,
    error,
    dispatchAction,
    createNewRoom,
    refreshRoom: () => fetchRoomSnapshot(normalizedCode),
  };
}
