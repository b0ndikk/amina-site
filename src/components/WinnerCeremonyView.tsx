import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  GitBranch,
  MailOpen,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  Trophy,
  X,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { useGame } from '../context/GameContext';
import { rankTeams } from '../utils/scoring';

export const WinnerCeremonyView: React.FC = () => {
  const {
    room,
    setPhase,
    setEnvelopeOpened,
    setHostJustificationScore,
    resetGame,
  } = useGame();

  const [showMatrixModal, setShowMatrixModal] = useState(false);

  const ranked = rankTeams(room.teams);
  const winner = ranked[0];

  return (
    <div className="min-h-[calc(100vh-56px)] paper-texture bg-[#0d0807] pb-24 px-4 sm:px-8 pt-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <p className="text-xs uppercase tracking-[0.3em] text-[#c9a35b] mb-2">
            Финал · 100-балльная историческая оценка
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-bold text-[#f6eedc]">
            ИСТОРИЯ ЗАВЕРШЕНА
          </h1>
          <p className="font-serif-body italic text-2xl sm:text-3xl text-[#e0c387] mt-2">
            «Кто оказался ближе всего к реальности?»
          </p>
        </div>

        {/* Animated Vintage Wax-Sealed Envelope Reveal */}
        <AnimatePresence mode="wait">
          {!room.envelopeOpened ? (
            <motion.div
              key="closed-envelope"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05, y: -20 }}
              className="max-w-xl mx-auto my-12"
            >
              <button
                onClick={() => setEnvelopeOpened(true)}
                className="group w-full parchment-card rounded-2xl p-10 sm:p-12 text-center relative overflow-hidden border-2 border-[#c9a35b]/60 transition-transform hover:scale-[1.02] cursor-pointer"
              >
                {/* Decorative envelope flap lines */}
                <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#d8c19a]/70 to-transparent border-b border-[#8c6438]/30" />

                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#8c1d24] to-[#560f14] border-4 border-[#c9a35b]/60 shadow-[0_8px_25px_rgba(122,30,36,0.6)] flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                    <MailOpen className="w-9 h-9 text-[#f6eedc]" />
                  </div>
                  <div className="text-xs uppercase tracking-[0.28em] text-[#6b3a24] font-semibold">
                    Архивный вердикт · С.-Петербург
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#211512] mt-2">
                    Вскрыть конверт и объявить победителя
                  </h2>
                  <p className="text-sm text-[#543622] mt-2">
                    Нажмите, чтобы сломать сургучную печать и открыть итоговый рейтинг четырёх
                    команд
                  </p>
                </div>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="opened-results"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Winner Highlight Banner */}
              {winner && (
                <div className="parchment-card rounded-2xl p-6 sm:p-9 mb-8 border-2 border-[#c9a35b] relative overflow-hidden">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="text-center md:text-left">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7a1e24] text-[#f6eedc] text-xs font-semibold uppercase tracking-[0.2em] mb-3">
                        <Trophy className="w-3.5 h-3.5 text-[#e0c387]" />
                        <span>Победитель исторической реконструкции</span>
                      </div>
                      <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#211512]">
                        Команда «{winner.team.name}»
                      </h2>
                      <p className="font-serif-body text-xl text-[#3b2418] mt-2 max-w-2xl">
                        {winner.score.routeTitle} — {winner.score.routeSummary}
                      </p>
                    </div>

                    <div className="shrink-0 text-center px-7 py-5 rounded-2xl bg-[#211512] text-[#f6eedc] border border-[#c9a35b]/60 shadow-xl">
                      <div className="text-[11px] uppercase tracking-[0.22em] text-[#c9a35b]">
                        Итоговый балл
                      </div>
                      <div className="font-display text-5xl font-bold text-[#e0c387] mt-1">
                        {winner.score.totalScore}
                        <span className="text-xl text-[#b8a78f]">/100</span>
                      </div>
                      <div className="text-xs text-emerald-300 mt-1">
                        Историческая точность: {winner.score.accuracyPercent}%
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Closing Literary Motto */}
              <div className="text-center my-8 px-4">
                <div className="gold-divider max-w-md mx-auto mb-5" />
                <p className="font-serif-body italic text-2xl sm:text-3xl text-[#f6eedc] max-w-3xl mx-auto leading-snug">
                  «Вы пытались изменить историю. Но только одна команда смогла восстановить её
                  такой, какой она была».
                </p>
                <div className="gold-divider max-w-md mx-auto mt-5" />
              </div>

              {/* Full 4-Team Ranking & Transparent 5-Criteria Breakdown */}
              <div className="space-y-4 mb-9">
                {ranked.map(({ team, score, rank }) => {
                  const isFirst = rank === 1;
                  return (
                    <div
                      key={team.id}
                      className={`imperial-panel rounded-2xl p-5 sm:p-6 ${
                        isFirst ? 'border-[#e0c387]/70 shadow-[0_0_32px_rgba(201,163,91,0.18)]' : ''
                      }`}
                      style={{ borderLeft: `5px solid ${team.color}` }}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center font-display text-xl font-bold shrink-0 ${
                              isFirst
                                ? 'bg-[#e0c387] text-[#140b09]'
                                : 'bg-[#211311] text-[#e0c387] border border-[#c9a35b]/30'
                            }`}
                          >
                            #{rank}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#f6eedc]">
                                Команда «{team.name}»
                              </h3>
                              {isFirst && <Award className="w-5 h-5 text-[#e0c387]" />}
                            </div>
                            <div className="text-xs text-[#b8a78f] flex items-center gap-2 mt-0.5">
                              <span>{score.routeTitle}</span>
                              <span>·</span>
                              <span className="text-emerald-300">
                                Точность: {score.accuracyPercent}%
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="font-display text-3xl font-bold text-[#e0c387]">
                          {score.totalScore}{' '}
                          <span className="text-sm font-sans font-normal text-[#b8a78f]">
                            / 100 баллов
                          </span>
                        </div>
                      </div>

                      {/* 5 Criteria Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs mb-4">
                        <div className="p-3 rounded-xl bg-[#130c0b] border border-white/5">
                          <div className="text-[#b8a78f] mb-1">Последовательность</div>
                          <div className="text-base font-bold text-[#f6eedc]">
                            {score.sequenceScore} <span className="text-[#8a7c6c]">/ 25</span>
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-[#130c0b] border border-white/5">
                          <div className="text-[#b8a78f] mb-1">Реальные действия</div>
                          <div className="text-base font-bold text-[#f6eedc]">
                            {score.alignmentScore} <span className="text-[#8a7c6c]">/ 25</span>
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-[#130c0b] border border-white/5">
                          <div className="text-[#b8a78f] mb-1">Издательское дело</div>
                          <div className="text-base font-bold text-[#f6eedc]">
                            {score.editorialScore} <span className="text-[#8a7c6c]">/ 20</span>
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-[#130c0b] border border-white/5">
                          <div className="text-[#b8a78f] mb-1">Итоговая судьба</div>
                          <div className="text-base font-bold text-[#f6eedc]">
                            {score.destinyScore} <span className="text-[#8a7c6c]">/ 20</span>
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-[#1a100e] border border-[#c9a35b]/30 col-span-2 sm:col-span-1">
                          <div className="text-[#e0c387] mb-1">Обоснование (ведущий)</div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-base font-bold text-[#f6eedc]">
                              {score.justificationScore} <span className="text-[#8a7c6c]">/ 10</span>
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() =>
                                  setHostJustificationScore(team.id, score.justificationScore - 1)
                                }
                                className="p-1 rounded bg-white/5 hover:bg-white/15 text-[#e0c387] cursor-pointer"
                                title="Уменьшить балл за аргументацию"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() =>
                                  setHostJustificationScore(team.id, score.justificationScore + 1)
                                }
                                className="p-1 rounded bg-white/5 hover:bg-white/15 text-[#e0c387] cursor-pointer"
                                title="Увеличить балл за аргументацию"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Key decisions strip */}
                      <div className="flex flex-wrap gap-1.5">
                        {CHAPTERS.map((ch) => {
                          const d = team.decisions.find((x) => x.chapterNumber === ch.number);
                          const opt = ch.choices.find((c) => c.key === d?.choiceKey);
                          return (
                            <span
                              key={ch.number}
                              className="px-2.5 py-1 rounded-md bg-[#130c0b] border border-white/5 text-[11px] text-[#d9cab3]"
                            >
                              <strong className="text-[#c9a35b]">{ch.roman}:</strong>{' '}
                              {opt?.shortTitle ?? '—'}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => setPhase('finale_stories')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1a100e] hover:bg-[#281614] border border-[#c9a35b]/35 text-sm text-[#e0c387] transition cursor-pointer"
                >
                  <GitBranch className="w-4 h-4" />
                  <span>Посмотреть все 4 маршрута ещё раз</span>
                </button>

                <button
                  onClick={() => setPhase('finale_documentary')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1a100e] hover:bg-[#281614] border border-[#c9a35b]/35 text-sm text-[#e0c387] transition cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Документальная хронология</span>
                </button>

                <button
                  onClick={() => setShowMatrixModal(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#261412] hover:bg-[#351b18] border border-[#c9a35b]/50 text-sm text-[#f6eedc] transition cursor-pointer"
                >
                  <Scale className="w-4 h-4 text-[#e0c387]" />
                  <span>Историческая матрица оценки</span>
                </button>

                <button
                  onClick={() => {
                    if (window.confirm('Начать новую игру с чистого листа?')) {
                      resetGame(true);
                    }
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#7a1e24] hover:bg-[#91242b] text-sm font-medium text-[#f6eedc] transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Новая игра</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Historical Scoring Matrix Modal */}
      {showMatrixModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="imperial-panel relative w-full max-w-5xl max-h-[88vh] overflow-y-auto rounded-2xl p-6 sm:p-8">
            <button
              onClick={() => setShowMatrixModal(false)}
              className="absolute top-5 right-5 p-2 rounded-lg text-[#b8a78f] hover:text-[#f6eedc] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-xs uppercase tracking-[0.24em] text-[#c9a35b] mb-1">
              Прозрачная методика оценки
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f6eedc]">
              Историческая матрица решений (100 баллов)
            </h2>
            <p className="text-xs sm:text-sm text-[#b8a78f] mt-2 mb-6">
              Баллы не начисляются произвольно: каждое решение соотнесено с документальным
              контекстом. Альтернативные выборы не объявляются «ошибками», а оцениваются по
              исторической вероятности и пониманию эпохи.
            </p>

            <div className="space-y-6">
              {CHAPTERS.map((ch) => (
                <div
                  key={ch.number}
                  className="p-4 sm:p-5 rounded-xl bg-[#130c0b] border border-[#c9a35b]/20"
                >
                  <div className="font-display text-lg font-bold text-[#e0c387] mb-3">
                    Глава {ch.roman}. «{ch.title}» ({ch.dateLabel})
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {ch.choices.map((opt) => {
                      const sum =
                        opt.matrix.sequencePoints +
                        opt.matrix.alignmentPoints +
                        opt.matrix.editorialPoints +
                        opt.matrix.destinyPoints;
                      const ruLetter = opt.key === 'A' ? 'А' : opt.key === 'B' ? 'Б' : 'В';
                      return (
                        <div
                          key={opt.key}
                          className="p-3.5 rounded-lg bg-[#1a100e] border border-white/5 text-xs space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#f6eedc]">
                              Вариант {ruLetter}: {opt.shortTitle}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-[#2e1715] text-[#e0c387] font-semibold shrink-0">
                              +{sum} б.
                            </span>
                          </div>
                          <div className="text-[11px] text-emerald-300/90">
                            {opt.matrix.evidenceLevel}
                          </div>
                          <p className="text-[#d6c6ad] leading-relaxed">
                            <strong className="text-[#e0c387]">Реально:</strong>{' '}
                            {opt.matrix.realPushkinAction}
                          </p>
                          <p className="text-[#b8a78f] italic">{opt.matrix.note}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
