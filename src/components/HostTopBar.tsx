import React, { useState } from 'react';
import {
  Archive,
  BookOpen,
  Clock,
  Feather,
  GraduationCap,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Users,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { useGame } from '../context/GameContext';

export const HostTopBar: React.FC = () => {
  const {
    room,
    setPhase,
    setArchiveOpen,
    testMode,
    setTestMode,
    toggleTeacherHints,
    startTimer,
    pauseTimer,
    resetTimer,
    addTimerSeconds,
    resetGame,
  } = useGame();

  const [isFullscreen, setIsFullscreen] = useState(false);

  const chapter = CHAPTERS[room.currentChapterIndex];
  const mins = Math.floor(room.timer.remainingSeconds / 60);
  const secs = room.timer.remainingSeconds % 60;
  const formattedTime = `${mins}:${secs.toString().padStart(2, '0')}`;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#c9a35b]/20 bg-[#120a09]/95 backdrop-blur-md px-4 lg:px-8 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand + Chapter progress */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setPhase('setup')}
            className="flex items-center gap-2 text-[#e0c387] hover:text-[#f6eedc] transition cursor-pointer"
            title="Настройки команд и комнаты"
          >
            <Feather className="w-4 h-4 text-[#c9a35b]" />
            <span className="font-display font-bold text-sm sm:text-base tracking-wide hidden sm:inline">
              ПУШКИН
            </span>
          </button>

          <span className="text-[#c9a35b]/30 hidden sm:inline">|</span>

          <div className="flex items-center gap-2 text-xs">
            {room.phase !== 'finale_stories' &&
              room.phase !== 'finale_documentary' &&
              room.phase !== 'winner' &&
              chapter && (
                <span className="px-2.5 py-1 rounded-md bg-[#241311] border border-[#c9a35b]/30 text-[#e0c387] font-medium">
                  Глава {chapter.roman} из IV · {chapter.dateLabel}
                </span>
              )}
          </div>
        </div>

        {/* Center: Online-Class Discussion Timer */}
        {(room.phase === 'scene' || room.phase === 'question') && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#1b100e] border border-[#c9a35b]/25">
            <Clock
              className={`w-3.5 h-3.5 ${
                room.timer.remainingSeconds <= 15 && room.timer.running
                  ? 'text-red-400 animate-pulse'
                  : 'text-[#c9a35b]'
              }`}
            />
            <span
              className={`font-mono text-sm font-semibold min-w-[42px] text-center ${
                room.timer.remainingSeconds <= 15 && room.timer.running
                  ? 'text-red-400'
                  : 'text-[#f6eedc]'
              }`}
            >
              {formattedTime}
            </span>
            <button
              onClick={() => (room.timer.running ? pauseTimer() : startTimer())}
              className="p-1 rounded-md hover:bg-white/10 text-[#e0c387] transition cursor-pointer"
              title={room.timer.running ? 'Пауза таймера' : 'Запустить таймер обсуждения'}
            >
              {room.timer.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => addTimerSeconds(30)}
              className="px-1.5 py-0.5 rounded text-[11px] hover:bg-white/10 text-[#b8a78f] hover:text-[#f3ead8] transition cursor-pointer"
              title="Добавить 30 секунд"
            >
              +30с
            </button>
            <button
              onClick={() => resetTimer(90)}
              className="p-1 rounded-md hover:bg-white/10 text-[#b8a78f] hover:text-[#f3ead8] transition cursor-pointer"
              title="Сбросить таймер (1:30)"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Right: Host Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTeacherHints}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition cursor-pointer ${
              room.showTeacherHints
                ? 'bg-[#c9a35b]/20 border-[#c9a35b] text-[#e0c387]'
                : 'bg-[#1a100e] border-[#c9a35b]/20 text-[#b8a78f] hover:text-[#f3ead8]'
            }`}
            title="Показать/скрыть методические подсказки преподавателю"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Методичка</span>
          </button>

          <button
            onClick={() => setArchiveOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1a100e] hover:bg-[#281614] border border-[#c9a35b]/25 text-xs text-[#e0c387] transition cursor-pointer"
          >
            <Archive className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Архив</span>
          </button>

          <button
            onClick={() => setPhase('setup')}
            className="p-1.5 rounded-lg bg-[#1a100e] hover:bg-[#281614] border border-[#c9a35b]/20 text-[#b8a78f] hover:text-[#f3ead8] transition cursor-pointer"
            title="Настройка названий команд"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-[#1a100e] hover:bg-[#281614] border border-[#c9a35b]/20 text-[#b8a78f] hover:text-[#f3ead8] transition cursor-pointer hidden sm:inline-flex"
            title="Полноэкранный режим для демонстрации"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => {
              if (window.confirm('Начать игру заново? Все текущие ответы команд будут сброшены.')) {
                resetGame(false);
              }
            }}
            className="p-1.5 rounded-lg bg-[#1a100e] hover:bg-[#3a1216] border border-[#c9a35b]/20 text-[#b8a78f] hover:text-red-300 transition cursor-pointer"
            title="Перезапустить игру с нуля"
          >
            <BookOpen className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
