import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, GitBranch, MessageSquare, Sparkles } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { useGame } from '../context/GameContext';

export const ConsequencesGridView: React.FC = () => {
  const { room, nextChapter } = useGame();
  const chapter = CHAPTERS[room.currentChapterIndex];
  const isLastChapter = room.currentChapterIndex === CHAPTERS.length - 1;

  return (
    <div className="min-h-[calc(100vh-56px)] paper-texture bg-[#0d0807] pb-20 px-4 sm:px-6 lg:px-8 pt-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-[#c9a35b] mb-1">
              Глава {chapter.roman} · {chapter.dateLabel} · Последствия решений
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#f6eedc]">
              Четыре сюжета одного Пушкина
            </h1>
          </div>

          <button
            onClick={nextChapter}
            className="inline-flex items-center gap-3 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#7a1e24] via-[#91242b] to-[#68171c] hover:from-[#91242b] hover:to-[#7a1e24] text-[#f6eedc] font-semibold tracking-[0.14em] uppercase text-xs sm:text-sm border border-[#c9a35b]/55 shadow-[0_12px_32px_rgba(122,30,36,0.5)] transition-all hover:scale-[1.02] cursor-pointer"
          >
            <span>{isLastChapter ? 'ПЕРЕЙТИ К ФИНАЛЬНЫМ ИСТОРИЯМ' : 'СЛЕДУЮЩАЯ ГЛАВА'}</span>
            <ArrowRight className="w-4 h-4 text-[#e0c387]" />
          </button>
        </div>

        {/* MANDATORY 2x2 SIMULTANEOUS GRID OF ALL 4 TEAMS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {room.teams.map((team, idx) => {
            const decision = team.decisions.find((d) => d.chapterNumber === chapter.number);
            const option = chapter.choices.find((c) => c.key === decision?.choiceKey);
            const ruLetter =
              option?.key === 'A' ? 'А' : option?.key === 'B' ? 'Б' : option?.key === 'C' ? 'В' : '—';

            // Check if any previous branch triggers a special echo for this team's current choice
            let branchEcho: string | null = null;
            if (option?.branchEchoes) {
              for (const prev of team.decisions) {
                if (prev.chapterNumber < chapter.number && option.branchEchoes[prev.branchId]) {
                  branchEcho = option.branchEchoes[prev.branchId];
                }
              }
            }

            return (
              <motion.article
                key={team.id}
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="imperial-panel rounded-2xl overflow-hidden flex flex-col"
                style={{ borderTop: `4px solid ${team.color}` }}
              >
                {/* Thematic Illustration Header */}
                <div className="relative h-40 sm:h-44 w-full bg-[#160d0b] overflow-hidden">
                  <img
                    src={chapter.image}
                    alt={option?.consequenceTitle || chapter.title}
                    className="w-full h-full object-cover object-center opacity-75"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, rgba(13,8,7,0.35) 0%, rgba(13,8,7,0.92) 100%)`,
                    }}
                  />

                  {/* Top Badges: Team Name + Opened Branch */}
                  <div className="absolute top-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                    <div
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase text-[#f6eedc] shadow"
                      style={{ backgroundColor: team.color }}
                    >
                      <span>Команда «{team.name}»</span>
                    </div>

                    {option && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0d0807]/85 border border-[#c9a35b]/45 text-[11px] text-[#e0c387]">
                        <GitBranch className="w-3 h-3" />
                        <span>{option.branchName}</span>
                      </div>
                    )}
                  </div>

                  {/* Selected Choice Title */}
                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="text-[11px] uppercase tracking-[0.18em] text-[#e0c387] mb-0.5">
                      Выбор команды · Вариант {ruLetter}
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#f6eedc] leading-snug">
                      {option ? option.label : 'Решение не зафиксировано'}
                    </h2>
                  </div>
                </div>

                {/* Continuation Story Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  {option ? (
                    <>
                      <div>
                        <h3 className="font-display text-base sm:text-lg font-semibold text-[#e0c387] mb-2">
                          {option.consequenceTitle}
                        </h3>
                        <p className="font-serif-body text-lg text-[#f3ead8]/95 leading-relaxed">
                          {option.consequenceText}
                        </p>

                        {branchEcho && (
                          <div className="mt-3 p-3 rounded-xl bg-[#241612] border border-[#c9a35b]/30 text-xs sm:text-sm text-[#e5d5b7] flex items-start gap-2">
                            <Sparkles className="w-4 h-4 text-[#c9a35b] shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-[#e0c387]">Влияние прошлых решений:</strong>{' '}
                              {branchEcho}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2.5 pt-3 border-t border-[#c9a35b]/15">
                        <div className="text-xs sm:text-sm text-[#b8a78f]">
                          <strong className="text-[#e0c387]">Последствие для маршрута:</strong>{' '}
                          {option.consequenceImpact}
                        </div>

                        {decision?.justification && (
                          <div className="p-2.5 rounded-lg bg-[#120b0a] border border-white/5 text-xs text-[#d6c6ad] flex items-start gap-2">
                            <MessageSquare className="w-3.5 h-3.5 text-[#c9a35b] shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-[#e0c387]">Аргумент команды:</strong> «
                              {decision.justification}»
                            </span>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-[#b8a78f]">Нет данных о выборе команды.</p>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Bottom Next Chapter CTA */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={nextChapter}
            className="inline-flex items-center gap-3 px-10 py-4 rounded-xl bg-gradient-to-r from-[#7a1e24] via-[#91242b] to-[#68171c] hover:from-[#91242b] hover:to-[#7a1e24] text-[#f6eedc] font-semibold tracking-[0.16em] uppercase text-sm sm:text-base border border-[#c9a35b]/55 shadow-[0_14px_38px_rgba(122,30,36,0.55)] transition-all hover:scale-[1.02] cursor-pointer"
          >
            <span>{isLastChapter ? 'ПЕРЕЙТИ К ФИНАЛЬНЫМ ИСТОРИЯМ' : 'СЛЕДУЮЩАЯ ГЛАВА'}</span>
            <ArrowRight className="w-5 h-5 text-[#e0c387]" />
          </button>
        </div>
      </div>
    </div>
  );
};
