import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { GameRoomState, TeamDecision, TeamState } from '../types/game';

const STORAGE_PREFIX = 'pushkin_choice_room_';
const ACTIVE_ROOM_KEY = 'pushkin_choice_active_room';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let supabaseClient: SupabaseClient | null = null;
if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

export type SyncBackendMode = 'supabase' | 'server' | 'local';

export function getDefaultTeams(): TeamState[] {
  return [
    {
      id: 'team-1',
      slotIndex: 0,
      name: 'ОНЕГИН',
      color: '#b8323e',
      accentBg: 'rgba(184, 50, 62, 0.16)',
      decisions: [],
      hostJustificationScore: null,
    },
    {
      id: 'team-2',
      slotIndex: 1,
      name: 'ЛИЦЕЙ',
      color: '#3a7ca5',
      accentBg: 'rgba(58, 124, 165, 0.16)',
      decisions: [],
      hostJustificationScore: null,
    },
    {
      id: 'team-3',
      slotIndex: 2,
      name: 'КАПИТАНСКАЯ ДОЧКА',
      color: '#3b8258',
      accentBg: 'rgba(59, 130, 88, 0.16)',
      decisions: [],
      hostJustificationScore: null,
    },
    {
      id: 'team-4',
      slotIndex: 3,
      name: 'СОВРЕМЕННИК',
      color: '#c9a35b',
      accentBg: 'rgba(201, 163, 91, 0.16)',
      decisions: [],
      hostJustificationScore: null,
    },
  ];
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'P';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function createInitialRoomState(roomCode?: string): GameRoomState {
  const code = (roomCode || generateRoomCode()).toUpperCase();
  const now = Date.now();
  return {
    roomCode: code,
    phase: 'start',
    currentChapterIndex: 0,
    teams: getDefaultTeams(),
    timer: {
      durationSeconds: 90,
      remainingSeconds: 90,
      running: false,
      updatedAt: now,
    },
    showTeacherHints: false,
    envelopeOpened: false,
    documentaryStep: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function getActiveRoomCode(): string | null {
  try {
    return localStorage.getItem(ACTIVE_ROOM_KEY);
  } catch {
    return null;
  }
}

export function setActiveRoomCode(code: string) {
  try {
    localStorage.setItem(ACTIVE_ROOM_KEY, code.toUpperCase());
  } catch {
    // ignore
  }
}

export function saveLocalRoom(state: GameRoomState) {
  try {
    localStorage.setItem(
      `${STORAGE_PREFIX}${state.roomCode.toUpperCase()}`,
      JSON.stringify(state)
    );
  } catch {
    // ignore storage quota issues
  }
}

export function loadLocalRoom(code: string): GameRoomState | null {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${code.toUpperCase()}`);
    if (!raw) return null;
    return JSON.parse(raw) as GameRoomState;
  } catch {
    return null;
  }
}

function getChannel(code: string): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  return new BroadcastChannel(`pushkin_room_${code.toUpperCase()}`);
}

export function broadcastLocal(state: GameRoomState) {
  saveLocalRoom(state);
  const ch = getChannel(state.roomCode);
  if (ch) {
    ch.postMessage({ type: 'STATE_UPDATE', state });
    ch.close();
  }
}

export async function fetchRoomState(code: string): Promise<{
  state: GameRoomState | null;
  backend: SyncBackendMode;
}> {
  const upper = code.toUpperCase();

  // 1. Try Supabase if configured
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('game_rooms')
        .select('state')
        .eq('room_code', upper)
        .maybeSingle();
      if (!error && data?.state) {
        const remote = data.state as GameRoomState;
        saveLocalRoom(remote);
        return { state: remote, backend: 'supabase' };
      }
    } catch {
      // fall through
    }
  }

  // 2. Try built-in Vite/Node API server
  try {
    const res = await fetch(`/api/rooms/${upper}`, { cache: 'no-store' });
    if (res.ok) {
      const remote = (await res.json()) as GameRoomState;
      saveLocalRoom(remote);
      return { state: remote, backend: 'server' };
    }
  } catch {
    // fall through to local
  }

  // 3. Fallback to localStorage
  return { state: loadLocalRoom(upper), backend: 'local' };
}

export async function pushRoomState(state: GameRoomState): Promise<SyncBackendMode> {
  const next: GameRoomState = { ...state, updatedAt: Date.now() };
  broadcastLocal(next);

  if (supabaseClient) {
    try {
      const { error } = await supabaseClient.from('game_rooms').upsert(
        {
          room_code: next.roomCode.toUpperCase(),
          state: next,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'room_code' }
      );
      if (!error) return 'supabase';
    } catch {
      // fall through
    }
  }

  try {
    const res = await fetch(`/api/rooms/${next.roomCode.toUpperCase()}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    });
    if (res.ok) return 'server';
  } catch {
    // local only
  }

  return 'local';
}

export async function submitTeamDecisionRemote(
  roomCode: string,
  teamId: string,
  decision: TeamDecision
): Promise<GameRoomState | null> {
  const upper = roomCode.toUpperCase();

  // Try atomic server endpoint first
  try {
    const res = await fetch(`/api/rooms/${upper}/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamId, decision }),
    });
    if (res.ok) {
      const data = (await res.json()) as { ok: boolean; state?: GameRoomState };
      if (data.state) {
        broadcastLocal(data.state);
        return data.state;
      }
    }
  } catch {
    // fallback below
  }

  // Fallback: fetch latest (Supabase or local), merge team decision cleanly, and push
  const { state: latest } = await fetchRoomState(upper);
  if (!latest) return null;

  const updated: GameRoomState = {
    ...latest,
    updatedAt: Date.now(),
    teams: latest.teams.map((t) => {
      if (t.id !== teamId) return t;
      const filtered = t.decisions.filter(
        (d) => d.chapterNumber !== decision.chapterNumber
      );
      return { ...t, decisions: [...filtered, decision] };
    }),
  };

  await pushRoomState(updated);
  return updated;
}

export function subscribeToRoom(
  roomCode: string,
  onUpdate: (state: GameRoomState, backend: SyncBackendMode) => void
): () => void {
  const upper = roomCode.toUpperCase();
  const cleanups: Array<() => void> = [];

  // 1. BroadcastChannel for instant multi-tab sync
  const ch = getChannel(upper);
  if (ch) {
    ch.onmessage = (ev) => {
      if (ev.data?.type === 'STATE_UPDATE' && ev.data?.state) {
        onUpdate(ev.data.state as GameRoomState, 'local');
      }
    };
    cleanups.push(() => ch.close());
  }

  // 2. Storage event fallback across tabs
  const storageHandler = (ev: StorageEvent) => {
    if (ev.key === `${STORAGE_PREFIX}${upper}` && ev.newValue) {
      try {
        const parsed = JSON.parse(ev.newValue) as GameRoomState;
        onUpdate(parsed, 'local');
      } catch {
        // ignore
      }
    }
  };
  window.addEventListener('storage', storageHandler);
  cleanups.push(() => window.removeEventListener('storage', storageHandler));

  // 3. Built-in SSE stream from Vite/Node server
  if (typeof EventSource !== 'undefined') {
    try {
      const es = new EventSource(`/api/rooms/${upper}/events`);
      es.onmessage = (ev) => {
        try {
          const parsed = JSON.parse(ev.data) as GameRoomState;
          saveLocalRoom(parsed);
          onUpdate(parsed, 'server');
        } catch {
          // ignore ping or malformed event
        }
      };
      es.onerror = () => {
        // EventSource auto-reconnects; if static build without backend, close quietly after first fail
        if (es.readyState === EventSource.CLOSED) {
          es.close();
        }
      };
      cleanups.push(() => es.close());
    } catch {
      // ignore
    }
  }

  // 4. Supabase Realtime if configured
  if (supabaseClient) {
    const channel = supabaseClient
      .channel(`room-${upper}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'game_rooms',
          filter: `room_code=eq.${upper}`,
        },
        (payload) => {
          const row = payload.new as { state?: GameRoomState } | undefined;
          if (row?.state) {
            saveLocalRoom(row.state);
            onUpdate(row.state, 'supabase');
          }
        }
      )
      .subscribe();
    cleanups.push(() => {
      supabaseClient?.removeChannel(channel);
    });
  }

  return () => {
    for (const fn of cleanups) {
      try {
        fn();
      } catch {
        // ignore
      }
    }
  };
}
