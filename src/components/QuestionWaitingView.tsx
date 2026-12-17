import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { useGame } from '../context/GameContext';
import type { ChoiceKey } from '../types/game';

export const QuestionWaitingView: React.FC = () => {
  const { room, setPhase, revealConsequences, submitTeamChoice } = useGame();
  const chapter = CHAPTERS[room.currentChapterIndex];

  // Option to hide chosen letters until reveal (so teams can't copy each other during oral answers!)
  const [hideLetters, setHideLetters] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const teamStatuses = room.teams.map((team) => {
    const decision = team.decisions.find((d) => d.chapterNumber === chapter.number);
    return { team, decision, answered: Boolean(decision) };
  });

  const answeredCount = teamStatuses.filter((s) => s.answered).length;
  const allAnswered = answeredCount === 4;
  const progressPct = (answeredCount / 4) * 100;

  const handlePick = async (teamId: string, key: ChoiceKey) => {
    await submitTeamChoice(teamId, key, notes[teamId]);
  };

  return (
    <div className="min-h-[calc(100vh-56px)] paper-texture bg-[#0d0807] pb-20 px-4 sm:px-8 pt-6">
      <div className="max-w-6xl mx-auto">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            onClick={() => setPhase('scene')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#b8a78f] hover:text-[#f3ead8] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Вернуться к тексту сцены</span>
          </button>

          <span className="px-3 py-1 rounded-full bg-[#241112] border border-[#c9a35b]/35 text-xs uppercase tracking-[0.2em] text-[#e0c387]">
            Глава {chapter.roman} из {CHAPTERS.length} · Вопрос–Ответ
          </span>
        </div>

        {/* Question & 3 Options Card */}
        <div className="imperial-panel rounded-2xl p-6 sm:p-8 mb-6">
          <p className="text-xs uppercase tracking-[0.24em] text-[#c9a35b] mb-2">
            {chapter.dateLabel} · «{chapter.title}»
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#f6eedc]">
            {chapter.questionTitle}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#b8a78f] max-w-3xl">
            {chapter.questionPrompt}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            {chapter.choices.map((choice) => {
              const ruLetter = choice.key === 'A' ? 'А' : choice.key === 'B' ? 'Б' : 'В';
              return (
                <div
                  key={choice.key}
                  className="p-4 sm:p-5 rounded-xl bg-[#130c0b] border border-[#c9a35b]/25 flex flex-col justify-between"
                >
                  <div>
                    <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#7a1e24]/85 border border-[#c9a35b]/45 font-display font-bold text-lg text-[#f6eedc] mb-3">
                      {ruLetter}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#f6eedc] leading-snug mb-2">
                      {choice.label}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#b8a78f] leading-relaxed">
                      {choice.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Teacher Hint */}
        {room.showTeacherHints && (
          <div className="mb-6 p-4 rounded-xl bg-[#1f160d] border border-[#c9a35b]/45 text-xs sm:text-sm text-[#e5d5b7]">
            <div className="flex items-center gap-2 text-[#e0c387] font-semibold mb-1">
              <GraduationCap className="w-4 h-4" />
              <span>Методическая подсказка ведущему</span>
            </div>
            {chapter.teacherHint}
          </div>
        )}

        {/* Direct Q&A Answer Input for All 4 Teams */}
        <div className="imperial-panel rounded-2xl p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#f6eedc]">
                Фиксация ответов четырёх команд
              </h2>
              <p className="text-xs sm:text-sm text-[#b8a78f] mt-0.5">
                Выберите вариант (А, Б или В) для каждой команды. Сюжет продолжится после
                получения всех четырёх ответов.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setHideLetters(!hideLetters)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1a100e] hover:bg-[#271614] border border-[#c9a35b]/25 text-xs text-[#e0c387] transition cursor-pointer"
                title="Скрывать выбранные буквы на экране, чтобы следующие команды не подсматривали"
              >
                {hideLetters ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{hideLetters ? 'Выборы скрыты' : 'Скрывать выбор'}</span>
              </button>

              <div className="text-right">
                <div className="text-[11px] uppercase tracking-[0.2em] text-[#b8a78f]">
                  Ответили
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-[#e0c387]">
                  {answeredCount} / 4
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-[#1a100e] overflow-hidden mb-6 border border-[#c9a35b]/20">
            <motion.div
              className="h-full bg-gradient-to-r from-[#7a1e24] via-[#c9a35b] to-[#e0c387]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>

          {/* 4 Team Direct-Answer Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-7">
            {teamStatuses.map(({ team, decision, answered }) => (
              <div
                key={team.id}
                className={`p-4 sm:p-5 rounded-xl border transition-all ${
                  answered
                    ? 'bg-[#122019]/80 border-emerald-500/45 shadow-[0_0_24px_rgba(16,185,129,0.1)]'
                    : 'bg-[#150d0c] border-[#c9a35b]/20'
                }`}
                style={{ borderLeft: `4px solid ${team.color}` }}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <div className="font-display font-bold text-lg text-[#f6eedc] truncate">
                      Команда «{team.name}»
                    </div>
                    <div
                      className={`text-xs font-medium flex items-center gap-1.5 mt-0.5 ${
                        answered ? 'text-emerald-300' : 'text-[#b8a78f]'
                      }`}
                    >
                      {answered ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>
                            {hideLetters
                              ? 'Ответ принят (скрыт)'
                              : `Ответ принят: вариант ${
                                  decision?.choiceKey === 'A'
                                    ? 'А'
                                    : decision?.choiceKey === 'B'
                                      ? 'Б'
                                      : 'В'
                                }`}
                          </span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5 text-[#c9a35b]" />
                          <span>Ожидаем ответ команды...</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Direct A / B / C buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    {(['A', 'B', 'C'] as ChoiceKey[]).map((key) => {
                      const ruLetter = key === 'A' ? 'А' : key === 'B' ? 'Б' : 'В';
                      const isSelected = decision?.choiceKey === key;
                      return (
                        <button
                          key={key}
                          onClick={() => handlePick(team.id, key)}
                          className={`w-11 h-11 rounded-xl font-display text-base font-bold transition-all cursor-pointer ${
                            isSelected && !hideLetters
                              ? 'bg-[#e0c387] text-[#140b09] shadow-[0_0_16px_rgba(224,195,135,0.45)] scale-105'
                              : isSelected && hideLetters
                                ? 'bg-emerald-700/80 text-white border border-emerald-400/60'
                                : 'bg-[#221412] hover:bg-[#341d19] text-[#f3ead8] border border-[#c9a35b]/30'
                          }`}
                          title={`Выбрать вариант ${ruLetter} для команды «${team.name}»`}
                        >
                          {ruLetter}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional brief justification note */}
                <input
                  type="text"
                  value={notes[team.id] ?? decision?.justification ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNotes((prev) => ({ ...prev, [team.id]: val }));
                    if (decision) {
                      submitTeamChoice(team.id, decision.choiceKey, val);
                    }
                  }}
                  placeholder="Краткий аргумент команды (необязательно)"
                  maxLength={140}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#0f0908]/80 border border-white/10 focus:border-[#c9a35b]/50 focus:outline-none text-xs text-[#e5d5b7] placeholder:text-[#786a5c]"
                />
              </div>
            ))}
          </div>

          {/* Reveal Consequences Button (STRICTLY LOCKED UNTIL 4/4) */}
          <div className="flex justify-end pt-4 border-t border-[#c9a35b]/15">
            <button
              onClick={revealConsequences}
              disabled={!allAnswered}
              className={`inline-flex items-center gap-3 px-8 py-4 rounded-xl font-semibold tracking-[0.14em] uppercase text-sm sm:text-base transition-all ${
                allAnswered
                  ? 'bg-gradient-to-r from-[#7a1e24] via-[#91242b] to-[#68171c] hover:from-[#91242b] hover:to-[#7a1e24] text-[#f6eedc] border border-[#e0c387]/60 shadow-[0_14px_38px_rgba(122,30,36,0.6)] hover:scale-[1.02] cursor-pointer'
                  : 'bg-[#1d1413] text-[#7a6d5e] border border-white/10 cursor-not-allowed'
              }`}
            >
              {allAnswered ? (
                <>
                  <Eye className="w-5 h-5 text-[#e0c387]" />
                  <span>ПОКАЗАТЬ ПОСЛЕДСТВИЯ (4 СЮЖЕТА)</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>ПОКАЗАТЬ ПОСЛЕДСТВИЯ ({answeredCount}/4)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
