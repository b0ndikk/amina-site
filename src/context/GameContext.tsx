import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import {
  createInitialRoomState,
  fetchRoomState,
  generateRoomCode,
  getActiveRoomCode,
  loadLocalRoom,
  pushRoomState,
  setActiveRoomCode,
  submitTeamDecisionRemote,
  subscribeToRoom,
  type SyncBackendMode,
} from '../services/roomSync';
import type { ChoiceKey, GamePhase, GameRoomState, TeamDecision } from '../types/game';

export type ViewRole = 'host' | 'team' | 'join';

interface GameContextValue {
  room: GameRoomState;
  role: ViewRole;
  activeTeamId: string | null;
  syncBackend: SyncBackendMode;
  testMode: boolean;
  setTestMode: (v: boolean) => void;
  archiveOpen: boolean;
  setArchiveOpen: (v: boolean) => void;
  aboutOpen: boolean;
  setAboutOpen: (v: boolean) => void;
  /** Navigation / Role switching */
  enterHostMode: (roomCode?: string) => void;
  enterTeamMode: (roomCode: string, teamId: string) => Promise<boolean>;
  openJoinScreen: () => void;
  /** Host mutations */
  setPhase: (phase: GamePhase) => void;
  updateTeamName: (teamId: string, name: string) => void;
  startGame: () => void;
  openQuestion: () => void;
  revealConsequences: () => void;
  nextChapter: () => void;
  goToChapter: (index: number, phase?: GamePhase) => void;
  setDocumentaryStep: (step: number) => void;
  setEnvelopeOpened: (opened: boolean) => void;
  toggleTeacherHints: () => void;
  setHostJustificationScore: (teamId: string, score: number) => void;
  /** Timer controls for online class */
  startTimer: (durationSeconds?: number) => void;
  pauseTimer: () => void;
  resetTimer: (durationSeconds?: number) => void;
  addTimerSeconds: (seconds: number) => void;
  /** Team & Test Mode decision submission */
  submitTeamChoice: (teamId: string, choiceKey: ChoiceKey, justification?: string) => Promise<void>;
  /** Reset entire game */
  resetGame: (newCode?: boolean) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

function parseInitialParams(): {
  role: ViewRole;
  roomCode: string | null;
  teamId: string | null;
} {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  const room = params.get('room')?.toUpperCase() || null;
  const team = params.get('team') || null;

  if (mode === 'team' && room && team) {
    return { role: 'team', roomCode: room, teamId: team };
  }
  if (mode === 'join') {
    return { role: 'join', roomCode: room, teamId: null };
  }
  return { role: 'host', roomCode: room, teamId: null };
}

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = parseInitialParams();

  const [role, setRole] = useState<ViewRole>(initial.role);
  const [activeTeamId, setActiveTeamId] = useState<string | null>(initial.teamId);
  const [syncBackend, setSyncBackend] = useState<SyncBackendMode>('local');
  const [testMode, setTestMode] = useState<boolean>(false);
  const [archiveOpen, setArchiveOpen] = useState<boolean>(false);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);

  const [room, setRoom] = useState<GameRoomState>(() => {
    const code = initial.roomCode || getActiveRoomCode() || generateRoomCode();
    const existing = loadLocalRoom(code);
    if (existing) {
      return {
        ...existing,
        currentChapterIndex: Math.min(existing.currentChapterIndex, CHAPTERS.length - 1),
      };
    }
    const fresh = createInitialRoomState(code);
    setActiveRoomCode(fresh.roomCode);
    return fresh;
  });

  const roomRef = useRef(room);
  roomRef.current = room;

  // Initial remote hydrate + subscribe to real-time updates
  useEffect(() => {
    const code = room.roomCode;
    let cancelled = false;

    fetchRoomState(code).then(({ state, backend }) => {
      if (cancelled) return;
      setSyncBackend(backend);
      if (state && state.updatedAt >= roomRef.current.updatedAt) {
        setRoom({
          ...state,
          currentChapterIndex: Math.min(state.currentChapterIndex, CHAPTERS.length - 1),
        });
      } else if (role === 'host') {
        // Push initial host room so teams can immediately find it
        pushRoomState(roomRef.current).then((b) => {
          if (!cancelled) setSyncBackend(b);
        });
      }
    });

    const unsubscribe = subscribeToRoom(code, (incoming, backend) => {
      if (cancelled) return;
      if (backend !== 'local') setSyncBackend(backend);
      setRoom((prev) => (incoming.updatedAt >= prev.updatedAt ? incoming : prev));
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [room.roomCode, role]);

  // Countdown timer tick (Host drives it and syncs periodically)
  useEffect(() => {
    if (!room.timer.running) return;
    const interval = setInterval(() => {
      setRoom((prev) => {
        if (!prev.timer.running) return prev;
        const nextRemaining = Math.max(0, prev.timer.remainingSeconds - 1);
        return {
          ...prev,
          timer: {
            ...prev.timer,
            remainingSeconds: nextRemaining,
            running: nextRemaining > 0,
            updatedAt: Date.now(),
          },
        };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [room.timer.running]);

  const commitRoom = useCallback((updater: (prev: GameRoomState) => GameRoomState) => {
    setRoom((prev) => {
      const next = { ...updater(prev), updatedAt: Date.now() };
      pushRoomState(next).then((b) => setSyncBackend(b));
      return next;
    });
  }, []);

  const enterHostMode = useCallback((roomCode?: string) => {
    const targetCode = (roomCode || roomRef.current.roomCode).toUpperCase();
    setRole('host');
    setActiveTeamId(null);
    setActiveRoomCode(targetCode);
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'host');
    url.searchParams.set('room', targetCode);
    url.searchParams.delete('team');
    window.history.replaceState({}, '', url.toString());
  }, []);

  const enterTeamMode = useCallback(async (roomCode: string, teamId: string): Promise<boolean> => {
    const upper = roomCode.trim().toUpperCase();
    const { state, backend } = await fetchRoomState(upper);
    setSyncBackend(backend);
    if (!state) return false;
    setRoom(state);
    setRole('team');
    setActiveTeamId(teamId);
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'team');
    url.searchParams.set('room', upper);
    url.searchParams.set('team', teamId);
    window.history.replaceState({}, '', url.toString());
    return true;
  }, []);

  const openJoinScreen = useCallback(() => {
    setRole('join');
    setActiveTeamId(null);
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'join');
    url.searchParams.delete('team');
    window.history.replaceState({}, '', url.toString());
  }, []);

  const setPhase = useCallback(
    (phase: GamePhase) => {
      commitRoom((prev) => ({
        ...prev,
        phase,
        timer: { ...prev.timer, running: false },
      }));
    },
    [commitRoom]
  );

  const updateTeamName = useCallback(
    (teamId: string, name: string) => {
      commitRoom((prev) => ({
        ...prev,
        teams: prev.teams.map((t) => (t.id === teamId ? { ...t, name } : t)),
      }));
    },
    [commitRoom]
  );

  const startGame = useCallback(() => {
    commitRoom((prev) => ({
      ...prev,
      phase: 'scene',
      currentChapterIndex: 0,
      teams: prev.teams.map((t) => ({
        ...t,
        name: t.name.trim() || `КОМАНДА ${t.slotIndex + 1}`,
      })),
    }));
  }, [commitRoom]);

  const openQuestion = useCallback(() => {
    commitRoom((prev) => ({
      ...prev,
      phase: 'question',
      timer: {
        durationSeconds: prev.timer.durationSeconds,
        remainingSeconds: prev.timer.durationSeconds,
        running: false,
        updatedAt: Date.now(),
      },
    }));
  }, [commitRoom]);

  const revealConsequences = useCallback(() => {
    commitRoom((prev) => ({
      ...prev,
      phase: 'consequences',
      timer: { ...prev.timer, running: false },
    }));
  }, [commitRoom]);

  const nextChapter = useCallback(() => {
    commitRoom((prev) => {
      if (prev.currentChapterIndex < CHAPTERS.length - 1) {
        return {
          ...prev,
          currentChapterIndex: prev.currentChapterIndex + 1,
          phase: 'scene',
          timer: {
            durationSeconds: prev.timer.durationSeconds,
            remainingSeconds: prev.timer.durationSeconds,
            running: false,
            updatedAt: Date.now(),
          },
        };
      }
      return {
        ...prev,
        phase: 'finale_stories',
        timer: { ...prev.timer, running: false },
      };
    });
  }, [commitRoom]);

  const goToChapter = useCallback(
    (index: number, phase: GamePhase = 'scene') => {
      const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, index));
      commitRoom((prev) => ({
        ...prev,
        currentChapterIndex: clamped,
        phase,
        timer: { ...prev.timer, running: false },
      }));
    },
    [commitRoom]
  );

  const setDocumentaryStep = useCallback(
    (step: number) => {
      commitRoom((prev) => ({ ...prev, documentaryStep: step }));
    },
    [commitRoom]
  );

  const setEnvelopeOpened = useCallback(
    (opened: boolean) => {
      commitRoom((prev) => ({ ...prev, envelopeOpened: opened }));
    },
    [commitRoom]
  );

  const toggleTeacherHints = useCallback(() => {
    commitRoom((prev) => ({ ...prev, showTeacherHints: !prev.showTeacherHints }));
  }, [commitRoom]);

  const setHostJustificationScore = useCallback(
    (teamId: string, score: number) => {
      commitRoom((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? { ...t, hostJustificationScore: Math.max(0, Math.min(10, score)) }
            : t
        ),
      }));
    },
    [commitRoom]
  );

  const startTimer = useCallback(
    (durationSeconds?: number) => {
      commitRoom((prev) => {
        const dur = durationSeconds ?? prev.timer.durationSeconds;
        const rem =
          durationSeconds !== undefined
            ? durationSeconds
            : prev.timer.remainingSeconds > 0
              ? prev.timer.remainingSeconds
              : dur;
        return {
          ...prev,
          timer: {
            durationSeconds: dur,
            remainingSeconds: rem,
            running: true,
            updatedAt: Date.now(),
          },
        };
      });
    },
    [commitRoom]
  );

  const pauseTimer = useCallback(() => {
    commitRoom((prev) => ({
      ...prev,
      timer: { ...prev.timer, running: false, updatedAt: Date.now() },
    }));
  }, [commitRoom]);

  const resetTimer = useCallback(
    (durationSeconds?: number) => {
      commitRoom((prev) => {
        const dur = durationSeconds ?? prev.timer.durationSeconds;
        return {
          ...prev,
          timer: {
            durationSeconds: dur,
            remainingSeconds: dur,
            running: false,
            updatedAt: Date.now(),
          },
        };
      });
    },
    [commitRoom]
  );

  const addTimerSeconds = useCallback(
    (seconds: number) => {
      commitRoom((prev) => ({
        ...prev,
        timer: {
          ...prev.timer,
          remainingSeconds: Math.max(0, prev.timer.remainingSeconds + seconds),
          updatedAt: Date.now(),
        },
      }));
    },
    [commitRoom]
  );

  const submitTeamChoice = useCallback(
    async (teamId: string, choiceKey: ChoiceKey, justification?: string) => {
      const current = roomRef.current;
      const chapter = CHAPTERS[current.currentChapterIndex];
      if (!chapter) return;
      const option = chapter.choices.find((c) => c.key === choiceKey);
      if (!option) return;

      const decision: TeamDecision = {
        chapterNumber: chapter.number,
        sceneId: `chapter-${chapter.number}-main`,
        choiceKey,
        branchId: option.branchId,
        branchName: option.branchName,
        timestamp: Date.now(),
        teamId,
        justification: justification?.trim() || undefined,
      };

      // Optimistic local update
      setRoom((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        teams: prev.teams.map((t) => {
          if (t.id !== teamId) return t;
          const filtered = t.decisions.filter((d) => d.chapterNumber !== chapter.number);
          return { ...t, decisions: [...filtered, decision] };
        }),
      }));

      // Atomic remote sync
      const synced = await submitTeamDecisionRemote(current.roomCode, teamId, decision);
      if (synced) {
        setRoom(synced);
      }
    },
    []
  );

  const resetGame = useCallback((newCode = false) => {
    const code = newCode ? generateRoomCode() : roomRef.current.roomCode;
    const fresh = createInitialRoomState(code);
    fresh.phase = 'setup';
    setActiveRoomCode(fresh.roomCode);
    setRoom(fresh);
    pushRoomState(fresh).then((b) => setSyncBackend(b));
  }, []);

  return (
    <GameContext.Provider
      value={{
        room,
        role,
        activeTeamId,
        syncBackend,
        testMode,
        setTestMode,
        archiveOpen,
        setArchiveOpen,
        aboutOpen,
        setAboutOpen,
        enterHostMode,
        enterTeamMode,
        openJoinScreen,
        setPhase,
        updateTeamName,
        startGame,
        openQuestion,
        revealConsequences,
        nextChapter,
        goToChapter,
        setDocumentaryStep,
        setEnvelopeOpened,
        toggleTeacherHints,
        setHostJustificationScore,
        startTimer,
        pauseTimer,
        resetTimer,
        addTimerSeconds,
        submitTeamChoice,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used inside GameProvider');
  }
  return ctx;
}
