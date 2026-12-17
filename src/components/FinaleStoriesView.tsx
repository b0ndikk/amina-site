import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, GitBranch } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { useGame } from '../context/GameContext';
import { evaluateTeamScore } from '../utils/scoring';

export const FinaleStoriesView: React.FC = () => {
  const { room, setPhase, setDocumentaryStep } = useGame();
  const [transitioning, setTransitioning] = useState(false);

  const handleRevealReality = () => {
    setTransitioning(true);
    window.setTimeout(() => {
      setDocumentaryStep(0);
      setPhase('finale_documentary');
    }, 2400);
  };

  return (
    <div className="relative min-h-[calc(100vh-56px)] paper-texture bg-[#0d0807] pb-20 px-4 sm:px-8 pt-8">
      {/* Cinematic Dimming Transition Overlay: "ЧЕТЫРЕ ВЕРСИИ. ОДНА РЕАЛЬНОСТЬ." */}
      <AnimatePresence>
        {transitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
            className="fixed inset-0 z-50 bg-[#050303] flex flex-col items-center justify-center text-center px-6"
          >
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="text-xs uppercase tracking-[0.34em] text-[#c9a35b] mb-4"
            >
              Документальная глава
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, duration: 0.9 }}
              className="font-display text-3xl sm:text-5xl md:text-6xl font-bold text-[#f6eedc] tracking-wide"
            >
              ЧЕТЫРЕ ВЕРСИИ. ОДНА РЕАЛЬНОСТЬ.
            </motion.h2>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-9">
          <p className="text-xs uppercase tracking-[0.28em] text-[#c9a35b] mb-2">
            Итог четырёх глав · Альтернативные биографии
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#f6eedc]">
            Четыре судьбы Александра Пушкина
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#b8a78f]">
            Сравните маршруты всех четырёх команд, прежде чем откроется документальная хроника
            подлинных событий 1830–1837 годов.
          </p>
        </div>

        {/* 4 Alternative Biography Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          {room.teams.map((team, idx) => {
            const evalResult = evaluateTeamScore(team);
            return (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="imperial-panel rounded-2xl p-6 flex flex-col justify-between gap-4"
                style={{ borderTop: `4px solid ${team.color}` }}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#f6eedc]"
                      style={{ backgroundColor: team.color }}
                    >
                      Команда «{team.name}»
                    </span>
                    <span className="text-xs text-[#e0c387] inline-flex items-center gap-1.5">
                      <GitBranch className="w-3.5 h-3.5" />
                      <span>{evalResult.routeTitle}</span>
                    </span>
                  </div>

                  <p className="font-serif-body text-xl text-[#f3ead8] leading-relaxed mb-4">
                    {evalResult.routeSummary}
                  </p>

                  {/* Key Decisions Trail */}
                  <div className="space-y-1.5 mb-4">
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[#c9a35b]">
                      Ключевые развилки маршрута
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {CHAPTERS.map((ch) => {
                        const d = team.decisions.find((x) => x.chapterNumber === ch.number);
                        const opt = ch.choices.find((c) => c.key === d?.choiceKey);
                        return (
                          <div
                            key={ch.number}
                            className="p-2.5 rounded-lg bg-[#130c0b] border border-white/5 text-xs"
                          >
                            <span className="text-[#c9a35b] font-semibold">Гл. {ch.roman}:</span>{' '}
                            <span className="text-[#e5d5b7]">
                              {opt ? opt.shortTitle : 'Не выбрано'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#180e0c] border border-[#c9a35b]/25">
                  <div className="text-[11px] uppercase tracking-[0.2em] text-[#e0c387] mb-1">
                    Альтернативный финал версии
                  </div>
                  <p className="text-xs sm:text-sm text-[#e5d5b7] leading-relaxed">
                    {evalResult.alternativeEnding}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleRevealReality}
            className="inline-flex items-center gap-3 px-10 py-4 rounded-xl bg-gradient-to-r from-[#7a1e24] via-[#91242b] to-[#68171c] hover:from-[#91242b] hover:to-[#7a1e24] text-[#f6eedc] font-semibold tracking-[0.16em] uppercase text-sm sm:text-base border border-[#e0c387]/60 shadow-[0_16px_42px_rgba(122,30,36,0.6)] transition-all hover:scale-[1.02] cursor-pointer"
          >
            <span>КАК БЫЛО НА САМОМ ДЕЛЕ</span>
            <ArrowRight className="w-5 h-5 text-[#e0c387]" />
          </button>
        </div>
      </div>
    </div>
  );
};
