import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Archive,
  CheckCircle2,
  Clock,
  Feather,
  GitBranch,
  Send,
  Trophy,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { useGame } from '../context/GameContext';
import { evaluateTeamScore, rankTeams } from '../utils/scoring';
import type { ChoiceKey } from '../types/game';

export const TeamPlayerView: React.FC = () => {
  const { room, activeTeamId, submitTeamChoice, setArchiveOpen } = useGame();
  const team = room.teams.find((t) => t.id === activeTeamId) || room.teams[0];
  const chapter = CHAPTERS[room.currentChapterIndex];

  const existingDecision = chapter
    ? team.decisions.find((d) => d.chapterNumber === chapter.number)
    : undefined;

  const [selectedKey, setSelectedKey] = useState<ChoiceKey | null>(
    existingDecision?.choiceKey ?? null
  );
  const [justification, setJustification] = useState(existingDecision?.justification ?? '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSelectedKey(existingDecision?.choiceKey ?? null);
    setJustification(existingDecision?.justification ?? '');
  }, [chapter?.number, existingDecision?.choiceKey, existingDecision?.justification]);

  const answeredCount = chapter
    ? room.teams.filter((t) => t.decisions.some((d) => d.chapterNumber === chapter.number)).length
    : 0;

  const handleConfirm = async () => {
    if (!selectedKey || !chapter) return;
    setSubmitting(true);
    await submitTeamChoice(team.id, selectedKey, justification);
    setSubmitting(false);
  };

  const mins = Math.floor(room.timer.remainingSeconds / 60);
  const secs = room.timer.remainingSeconds % 60;

  return (
    <div className="min-h-screen paper-texture bg-[#0d0807] text-[#f3ead8] pb-14">
      {/* Compact Team Header */}
      <header
        className="sticky top-0 z-20 bg-[#120a09]/95 backdrop-blur-md border-b border-[#c9a35b]/20 px-4 py-3"
        style={{ borderTop: `4px solid ${team.color}` }}
      >
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#b8a78f]">
              <Feather className="w-3.5 h-3.5 text-[#c9a35b]" />
              <span>Комната {room.roomCode} · Вы играете за А. С. Пушкина</span>
            </div>
            <div className="font-display text-lg sm:text-xl font-bold text-[#f6eedc] truncate">
              Команда «{team.name}»
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {room.timer.running && (
              <div className="px-2.5 py-1 rounded-lg bg-[#221311] border border-[#c9a35b]/35 font-mono text-xs text-[#e0c387] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {mins}:{secs.toString().padStart(2, '0')}
                </span>
              </div>
            )}

            <button
              onClick={() => setArchiveOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1c110f] border border-[#c9a35b]/30 text-xs text-[#e0c387] cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Архив</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-6">
        {/* Waiting for Start */}
        {(room.phase === 'start' || room.phase === 'setup') && (
          <div className="imperial-panel rounded-2xl p-8 text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#241211] border border-[#c9a35b]/40 flex items-center justify-center mb-4">
              <Feather className="w-7 h-7 text-[#e0c387]" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f6eedc]">
              Команда «{team.name}» подключена!
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#b8a78f] max-w-md mx-auto">
              Вы играете за Александра Сергеевича Пушкина. Ожидайте, пока ведущий запустит первую
              главу на общем экране.
            </p>
          </div>
        )}

        {/* Scene Phase */}
        {room.phase === 'scene' && chapter && (
          <motion.div
            key={`team-scene-${chapter.number}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            <div className="imperial-panel rounded-2xl overflow-hidden">
              <div className="relative h-48 sm:h-56">
                <img
                  src={chapter.image}
                  alt={chapter.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d0807] via-[#0d0807]/40 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5">
                  <div className="text-xs uppercase tracking-[0.2em] text-[#e0c387]">
                    Глава {chapter.roman} · {chapter.dateLabel}
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f6eedc]">
                    «{chapter.title}»
                  </h1>
                </div>
              </div>
              <div className="p-5 sm:p-6">
                <p className="font-serif-body text-lg sm:text-xl text-[#f3ead8] leading-relaxed">
                  {chapter.narratorIntro}
                </p>
                <div className="mt-5 p-3.5 rounded-xl bg-[#180f0d] border border-[#c9a35b]/25 text-xs sm:text-sm text-[#e0c387] flex items-center gap-2">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>
                    Следите за сценой на экране ведущего. Скоро откроется вопрос для голосования.
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Question Phase */}
        {room.phase === 'question' && chapter && (
          <motion.div
            key={`team-q-${chapter.number}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            <div className="imperial-panel rounded-2xl p-5 sm:p-6">
              <div className="text-xs uppercase tracking-[0.2em] text-[#c9a35b] mb-1">
                Глава {chapter.roman} · {chapter.dateLabel}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f6eedc]">
                {chapter.questionTitle}
              </h1>
              <p className="text-sm text-[#b8a78f] mt-2">{chapter.questionPrompt}</p>

              {existingDecision ? (
                <div className="mt-6 p-5 rounded-2xl bg-[#112018] border border-emerald-500/45 text-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
                  <h2 className="font-display text-xl font-bold text-[#f6eedc]">
                    Решение вашей команды принято!
                  </h2>
                  <p className="text-sm text-emerald-200/90 mt-1">
                    Вы выбрали вариант{' '}
                    <strong>
                      {existingDecision.choiceKey === 'A'
                        ? 'А'
                        : existingDecision.choiceKey === 'B'
                          ? 'Б'
                          : 'В'}
                    </strong>
                    : «{chapter.choices.find((c) => c.key === existingDecision.choiceKey)?.label}».
                  </p>
                  <p className="text-xs text-[#b8a78f] mt-3">
                    Ожидаем остальные команды ({answeredCount}/4). Чужие ответы скрыты до
                    общего открытия последствий.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-3">
                  {chapter.choices.map((choice) => {
                    const ruLetter = choice.key === 'A' ? 'А' : choice.key === 'B' ? 'Б' : 'В';
                    const active = selectedKey === choice.key;
                    return (
                      <button
                        key={choice.key}
                        onClick={() => setSelectedKey(choice.key)}
                        className={`w-full text-left p-4 sm:p-5 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#2c1315] border-[#e0c387] shadow-[0_0_24px_rgba(201,163,91,0.2)]'
                            : 'bg-[#140c0b] hover:bg-[#1e1210] border-[#c9a35b]/20'
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold shrink-0 ${
                              active
                                ? 'bg-[#e0c387] text-[#140b09]'
                                : 'bg-[#241311] text-[#e0c387] border border-[#c9a35b]/30'
                            }`}
                          >
                            {ruLetter}
                          </div>
                          <div>
                            <div className="font-display text-base sm:text-lg font-semibold text-[#f6eedc]">
                              {choice.label}
                            </div>
                            <div className="text-xs sm:text-sm text-[#b8a78f] mt-1">
                              {choice.description}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  {/* Optional Justification for Criterion #5 (10 pts) */}
                  <div className="pt-2">
                    <label className="block text-xs uppercase tracking-[0.18em] text-[#c9a35b] mb-1.5">
                      Краткое обоснование решения (до +10 баллов в финале)
                    </label>
                    <textarea
                      value={justification}
                      onChange={(e) => setJustification(e.target.value)}
                      rows={2}
                      maxLength={220}
                      placeholder="Почему ваша команда выбрала этот шаг для Пушкина? (необязательно)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#120b0a] border border-[#c9a35b]/25 focus:border-[#e0c387] focus:outline-none text-sm text-[#f3ead8] resize-none"
                    />
                  </div>

                  <button
                    disabled={!selectedKey || submitting}
                    onClick={handleConfirm}
                    className={`w-full mt-2 inline-flex items-center justify-center gap-2.5 py-4 rounded-xl font-semibold tracking-[0.14em] uppercase text-sm transition ${
                      selectedKey
                        ? 'bg-gradient-to-r from-[#7a1e24] to-[#91242b] hover:from-[#91242b] hover:to-[#7a1e24] text-[#f6eedc] border border-[#e0c387]/50 cursor-pointer'
                        : 'bg-[#1d1413] text-[#7a6d5e] border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Отправка...' : 'ПОДТВЕРДИТЬ РЕШЕНИЕ'}</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Consequences Phase */}
        {room.phase === 'consequences' && chapter && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="imperial-panel rounded-2xl overflow-hidden"
          >
            {(() => {
              const choice = chapter.choices.find(
                (c) => c.key === existingDecision?.choiceKey
              );
              return (
                <>
                  <div className="relative h-44">
                    <img
                      src={chapter.image}
                      alt={chapter.title}
                      className="w-full h-full object-cover opacity-75"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d0807] via-[#0d0807]/50 to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5">
                      {choice && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0d0807]/85 border border-[#c9a35b]/40 text-xs text-[#e0c387] mb-2">
                          <GitBranch className="w-3.5 h-3.5" />
                          <span>{choice.branchName}</span>
                        </div>
                      )}
                      <h2 className="font-display text-2xl font-bold text-[#f6eedc]">
                        {choice?.consequenceTitle || 'Последствия главы'}
                      </h2>
                    </div>
                  </div>
                  <div className="p-5 sm:p-6 space-y-4">
                    <p className="font-serif-body text-xl text-[#f3ead8] leading-relaxed">
                      {choice?.consequenceText}
                    </p>
                    <p className="text-sm text-[#b8a78f] pt-3 border-t border-[#c9a35b]/15">
                      <strong className="text-[#e0c387]">Влияние на сюжет:</strong>{' '}
                      {choice?.consequenceImpact}
                    </p>
                    <p className="text-xs text-[#c9a35b]">
                      На экране ведущего сейчас показаны одновременно все 4 альтернативные истории
                      команд.
                    </p>
                  </div>
                </>
              );
            })()}
          </motion.div>
        )}

        {/* Finale & Winner Views for Team Device */}
        {(room.phase === 'finale_stories' ||
          room.phase === 'finale_documentary' ||
          room.phase === 'winner') && (
          <div className="imperial-panel rounded-2xl p-6 sm:p-8 space-y-5">
            {(() => {
              const score = evaluateTeamScore(team);
              const ranked = rankTeams(room.teams);
              const myRank = ranked.find((r) => r.team.id === team.id)?.rank ?? 1;

              return (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs uppercase tracking-[0.2em] text-[#c9a35b]">
                        Итог маршрута команды «{team.name}»
                      </div>
                      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f6eedc] mt-1">
                        {score.routeTitle}
                      </h1>
                    </div>
                    {room.phase === 'winner' && (
                      <div className="px-4 py-2 rounded-xl bg-[#291512] border border-[#e0c387]/50 text-center">
                        <Trophy className="w-5 h-5 text-[#e0c387] mx-auto mb-0.5" />
                        <div className="text-xs text-[#b8a78f]">Место</div>
                        <div className="font-display text-2xl font-bold text-[#e0c387]">
                          #{myRank}
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="font-serif-body text-xl text-[#f3ead8] leading-relaxed">
                    {score.routeSummary}
                  </p>
                  <p className="text-sm text-[#e5d5b7] p-4 rounded-xl bg-[#140c0b] border border-[#c9a35b]/20">
                    {score.alternativeEnding}
                  </p>

                  {room.phase === 'winner' && (
                    <div className="pt-4 border-t border-[#c9a35b]/20">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold text-[#e0c387]">
                          Итоговая историческая оценка
                        </span>
                        <span className="font-display text-3xl font-bold text-[#e0c387]">
                          {score.totalScore} / 100
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                        <div className="p-2.5 rounded-lg bg-[#140c0b]">
                          <div className="text-[#b8a78f]">Хронология</div>
                          <div className="font-bold text-[#f6eedc]">{score.sequenceScore}/25</div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#140c0b]">
                          <div className="text-[#b8a78f]">Решения</div>
                          <div className="font-bold text-[#f6eedc]">{score.alignmentScore}/25</div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#140c0b]">
                          <div className="text-[#b8a78f]">Издательство</div>
                          <div className="font-bold text-[#f6eedc]">{score.editorialScore}/20</div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#140c0b]">
                          <div className="text-[#b8a78f]">Судьба</div>
                          <div className="font-bold text-[#f6eedc]">{score.destinyScore}/20</div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#140c0b]">
                          <div className="text-[#b8a78f]">Аргументы</div>
                          <div className="font-bold text-[#f6eedc]">
                            {score.justificationScore}/10
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}

        {/* Team's Own Decision Trail */}
        {team.decisions.length > 0 && (
          <div className="mt-6 imperial-panel rounded-2xl p-5">
            <div className="text-xs uppercase tracking-[0.2em] text-[#c9a35b] mb-3">
              История решений вашей команды
            </div>
            <div className="space-y-2">
              {team.decisions
                .slice()
                .sort((a, b) => a.chapterNumber - b.chapterNumber)
                .map((d) => {
                  const ch = CHAPTERS.find((c) => c.number === d.chapterNumber);
                  const opt = ch?.choices.find((c) => c.key === d.choiceKey);
                  return (
                    <div
                      key={d.chapterNumber}
                      className="flex items-center justify-between gap-3 text-xs p-2.5 rounded-lg bg-[#130c0b]"
                    >
                      <span className="text-[#b8a78f]">
                        Глава {ch?.roman}: <strong className="text-[#f3ead8]">{opt?.shortTitle}</strong>
                      </span>
                      <span className="text-[#c9a35b] shrink-0">{d.branchName}</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
