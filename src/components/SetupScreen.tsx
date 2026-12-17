import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Feather, Play, RotateCcw } from 'lucide-react';
import { useGame } from '../context/GameContext';

export const SetupScreen: React.FC = () => {
  const { room, updateTeamName, startGame, setPhase, resetGame } = useGame();

  return (
    <div className="min-h-screen paper-texture bg-[#0d0807] text-[#f3ead8] px-4 sm:px-8 py-8 flex flex-col justify-center">
      <div className="max-w-5xl w-full mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <button
            onClick={() => setPhase('start')}
            className="inline-flex items-center gap-2 text-sm text-[#b8a78f] hover:text-[#f3ead8] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>На стартовый экран</span>
          </button>

          <button
            onClick={() => resetGame(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#c9a35b]/25 bg-[#1a100e] hover:bg-[#271614] text-xs text-[#e0c387] transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Сбросить прогресс</span>
          </button>
        </div>

        {/* Title & Concept Banner */}
        <div className="text-center max-w-3xl mx-auto mb-9">
          <p className="text-xs tracking-[0.26em] uppercase text-[#c9a35b] mb-2">
            Настройка игры · Формат вопрос–ответ (4 вопроса)
          </p>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-[#f6eedc]">
            Регистрация четырёх команд
          </h1>
          <div className="mt-4 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#2a1013]/80 border border-[#7a1e24] text-xs sm:text-sm text-[#f3ead8]">
            <Feather className="w-4 h-4 text-[#e0c387] shrink-0" />
            <span>
              <strong>Важно:</strong> все четыре команды играют за одного{' '}
              <strong>Александра Сергеевича Пушкина</strong>. Команды обсуждают вопросы на
              онлайн-паре и называют ведущему выбранный вариант (А, Б или В).
            </span>
          </div>
        </div>

        {/* 4 Clean Editable Team Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
          {room.teams.map((team, idx) => (
            <motion.div
              key={team.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="imperial-panel rounded-2xl p-6"
              style={{ borderTop: `3px solid ${team.color}` }}
            >
              <div className="flex items-center gap-2 mb-2.5">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: team.color }}
                />
                <span className="text-xs uppercase tracking-[0.2em] text-[#b8a78f]">
                  Команда {idx + 1} · Играет за А. С. Пушкина
                </span>
              </div>
              <input
                type="text"
                value={team.name}
                onChange={(e) => updateTeamName(team.id, e.target.value)}
                maxLength={32}
                placeholder={`Команда ${idx + 1}`}
                className="w-full px-4 py-3 rounded-xl bg-[#0f0908] border border-[#c9a35b]/30 focus:border-[#e0c387] focus:outline-none font-display text-xl sm:text-2xl font-semibold text-[#f6eedc] transition"
              />
            </motion.div>
          ))}
        </div>

        {/* Start Game CTA */}
        <div className="flex flex-col items-center gap-3">
          <button
            onClick={startGame}
            className="inline-flex items-center gap-3 px-10 py-4 rounded-xl bg-gradient-to-r from-[#7a1e24] via-[#91242b] to-[#68171c] hover:from-[#91242b] hover:to-[#7a1e24] text-[#f6eedc] font-semibold tracking-[0.16em] uppercase text-base border border-[#c9a35b]/55 shadow-[0_14px_38px_rgba(122,30,36,0.55)] transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current text-[#e0c387]" />
            <span>НАЧАТЬ ИГРУ</span>
          </button>
          <p className="text-xs text-[#b8a78f]">
            4 ключевых вопроса · Одновременный показ последствий в сетке 2×2 · Прогресс сохраняется
            автоматически
          </p>
        </div>
      </div>
    </div>
  );
};
