import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Feather, GraduationCap, MapPin, MessageSquareQuote, Sparkles } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { useGame } from '../context/GameContext';
import { TypewriterText } from './TypewriterText';

const CHARACTER_BADGES: Record<string, { initials: string; bg: string }> = {
  pushkin: { initials: 'АП', bg: 'from-[#7a1e24] to-[#4a1014]' },
  delvig: { initials: 'АД', bg: 'from-[#355070] to-[#1e2f44]' },
  vyazemsky: { initials: 'ПВ', bg: 'from-[#5a4232] to-[#34251c]' },
  bulgarin: { initials: 'ФБ', bg: 'from-[#4a3f35] to-[#26201b]' },
  zhukovsky: { initials: 'ВЖ', bg: 'from-[#3b5249] to-[#1f2e28]' },
  gogol: { initials: 'НГ', bg: 'from-[#6d4c3d] to-[#3c2820]' },
  narrator: { initials: 'ХР', bg: 'from-[#7a6030] to-[#3e3015]' },
};

export const SceneView: React.FC = () => {
  const { room, openQuestion } = useGame();
  const chapter = CHAPTERS[room.currentChapterIndex];
  const [visibleDialogues, setVisibleDialogues] = useState(1);

  useEffect(() => {
    setVisibleDialogues(1);
  }, [chapter.number]);

  // Collect distinct prior-branch reflections active among the 4 teams
  const activeReflections: Array<{ teamName: string; color: string; text: string }> = [];
  if (chapter.priorBranchReflections) {
    for (const team of room.teams) {
      for (let i = team.decisions.length - 1; i >= 0; i--) {
        const ref = chapter.priorBranchReflections[team.decisions[i].branchId];
        if (ref) {
          activeReflections.push({ teamName: team.name, color: team.color, text: ref });
          break;
        }
      }
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] paper-texture bg-[#0d0807] pb-16">
      {/* Animated Antique Newspaper Ticker */}
      <div className="overflow-hidden border-b border-[#c9a35b]/20 bg-[#180e0c] py-2">
        <div className="flex whitespace-nowrap animate-newspaper-marquee text-[11px] tracking-[0.28em] uppercase text-[#c9a35b]/80 font-medium">
          <span className="mx-8">✦ {chapter.newspaperHeadline}</span>
          <span className="mx-8">✦ ГЛАВА {chapter.roman}: {chapter.title}</span>
          <span className="mx-8">✦ {chapter.newspaperHeadline}</span>
          <span className="mx-8">✦ ГЛАВА {chapter.roman}: {chapter.title}</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-6">
        {/* Hero Visual Novel Stage */}
        <motion.div
          key={chapter.number}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative rounded-2xl overflow-hidden border border-[#c9a35b]/30 shadow-[0_24px_60px_rgba(0,0,0,0.7)] mb-7"
        >
          <div className="aspect-[21/9] sm:aspect-[21/8] w-full relative bg-[#140b0a]">
            <img
              src={chapter.image}
              alt={chapter.title}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d0807] via-[#0d0807]/35 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0d0807]/75 via-transparent to-transparent" />

            {/* Chapter Overlay Title */}
            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#241112]/90 border border-[#c9a35b]/40 text-[11px] uppercase tracking-[0.22em] text-[#e0c387] mb-2.5">
                  <Feather className="w-3 h-3" />
                  <span>
                    Глава {chapter.roman} из IV · {chapter.dateLabel}
                  </span>
                </div>
                <h1 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold text-[#f6eedc] drop-shadow">
                  «{chapter.title}»
                </h1>
                <div className="mt-2 flex items-center gap-2 text-xs sm:text-sm text-[#e5d5b7]/90">
                  <MapPin className="w-3.5 h-3.5 text-[#c9a35b]" />
                  <span>{chapter.location}</span>
                </div>
              </div>

              <span className="text-[11px] italic text-[#b8a78f] bg-[#0d0807]/75 px-3 py-1.5 rounded-lg border border-[#c9a35b]/20 self-start sm:self-end">
                {chapter.epigraphNote}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Narrator Box */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="imperial-panel rounded-2xl p-6 sm:p-7 mb-6"
        >
          <div className="text-[11px] uppercase tracking-[0.24em] text-[#c9a35b] mb-3 font-semibold">
            Хроника сцены
          </div>
          <p className="font-serif-body text-xl sm:text-2xl text-[#f3ead8] leading-relaxed">
            <TypewriterText text={chapter.narratorIntro} speedMs={10} />
          </p>
        </motion.div>

        {/* Dialogues */}
        <div className="space-y-4 mb-6">
          {chapter.dialogues.slice(0, visibleDialogues).map((line, idx) => {
            const badge = CHARACTER_BADGES[line.characterId] || CHARACTER_BADGES.narrator;
            return (
              <motion.div
                key={`${chapter.number}-dlg-${idx}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="imperial-panel rounded-2xl p-5 flex items-start gap-4"
              >
                <div
                  className={`w-12 h-12 rounded-full bg-gradient-to-br ${badge.bg} border border-[#c9a35b]/50 flex items-center justify-center font-display font-bold text-[#f6eedc] text-base shrink-0 shadow-md`}
                >
                  {badge.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2 mb-1">
                    <span className="font-display font-semibold text-lg text-[#e0c387]">
                      {line.speaker}
                    </span>
                    <span className="text-xs text-[#b8a78f]">· {line.role}</span>
                  </div>
                  <p className="font-serif-body text-lg sm:text-xl text-[#f3ead8]/95 leading-relaxed">
                    <TypewriterText text={line.text} speedMs={12} />
                  </p>
                </div>
              </motion.div>
            );
          })}

          {visibleDialogues < chapter.dialogues.length && (
            <div className="flex justify-center">
              <button
                onClick={() => setVisibleDialogues((v) => v + 1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#221311] hover:bg-[#311b18] border border-[#c9a35b]/35 text-sm text-[#e0c387] transition cursor-pointer"
              >
                <MessageSquareQuote className="w-4 h-4" />
                <span>
                  Следующая реплика ({visibleDialogues}/{chapter.dialogues.length})
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Dynamic Branch Echoes from Previous Chapters */}
        {activeReflections.length > 0 && (
          <div className="imperial-panel rounded-2xl p-5 mb-6 border-[#c9a35b]/35">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#e0c387] mb-3">
              <Sparkles className="w-4 h-4 text-[#c9a35b]" />
              <span>Отголоски прошлых решений команд в этой главе</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeReflections.map((item) => (
                <div
                  key={item.teamName}
                  className="p-3 rounded-xl bg-[#120b0a] border border-white/5 text-xs sm:text-sm text-[#e5d5b7]"
                >
                  <div className="flex items-center gap-2 font-semibold mb-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[#f6eedc]">Команда «{item.teamName}»</span>
                  </div>
                  <p className="text-[#b8a78f] leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Teacher Methodology Hint (Online Class Mode) */}
        {room.showTeacherHints && (
          <div className="mb-6 p-5 rounded-2xl bg-[#1f160d] border border-[#c9a35b]/45 text-sm text-[#f3ead8]">
            <div className="flex items-center gap-2 text-[#e0c387] font-semibold mb-1.5">
              <GraduationCap className="w-4 h-4" />
              <span>Методическая подсказка ведущему</span>
            </div>
            <p className="text-[#e5d5b7] leading-relaxed">{chapter.teacherHint}</p>
          </div>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
          {visibleDialogues < chapter.dialogues.length ? (
            <button
              onClick={() => setVisibleDialogues(chapter.dialogues.length)}
              className="text-xs text-[#b8a78f] hover:text-[#e0c387] underline underline-offset-4 cursor-pointer"
            >
              Показать все реплики сразу
            </button>
          ) : (
            <span className="text-xs text-[#b8a78f]">
              Перейдите к вопросу, чтобы отметить ответы всех четырёх команд.
            </span>
          )}

          <button
            onClick={openQuestion}
            className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-[#7a1e24] via-[#91242b] to-[#68171c] hover:from-[#91242b] hover:to-[#7a1e24] text-[#f6eedc] font-semibold tracking-[0.14em] uppercase text-sm sm:text-base border border-[#c9a35b]/50 shadow-[0_12px_32px_rgba(122,30,36,0.5)] transition-all hover:scale-[1.02] cursor-pointer"
          >
            <span>ОТКРЫТЬ ВОПРОС ДЛЯ КОМАНД</span>
            <ArrowRight className="w-5 h-5 text-[#e0c387]" />
          </button>
        </div>
      </div>
    </div>
  );
};
