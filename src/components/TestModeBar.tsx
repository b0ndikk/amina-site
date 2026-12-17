import React from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { useGame } from '../context/GameContext';
import type { ChoiceKey } from '../types/game';

export const TestModeBar: React.FC = () => {
  const { room, testMode, setTestMode, submitTeamChoice } = useGame();
  if (!testMode) return null;

  const chapter = CHAPTERS[room.currentChapterIndex];
  const canAnswer = room.phase === 'question' && chapter;

  const sampleJustifications: Record<ChoiceKey, string> = {
    A: 'Команда считает этот шаг наиболее решительным в контексте 1830-х годов.',
    B: 'Мы опираемся на сохранение литературного круга и исторической преемственности.',
    C: 'Выбор отражает баланс между творчеством, критикой и общественным влиянием.',
  };

  const autoFillRemaining = async () => {
    if (!chapter) return;
    const keys: ChoiceKey[] = ['A', 'B', 'C'];
    for (let i = 0; i < room.teams.length; i++) {
      const team = room.teams[i];
      const already = team.decisions.some((d) => d.chapterNumber === chapter.number);
      if (!already) {
        // Spread answers across A, B, C so the 2x2 grid looks diverse during quick testing!
        const key = keys[(i + room.currentChapterIndex) % 3];
        await submitTeamChoice(team.id, key, sampleJustifications[key]);
      }
    }
  };

  return (
    <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-40 sm:w-[440px] imperial-panel rounded-2xl p-4 border-[#c9a35b]/50 shadow-2xl">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#e0c387]" />
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e0c387]">
            Тестовый режим · Симулятор 4 команд
          </span>
        </div>
        <button
          onClick={() => setTestMode(false)}
          className="p-1 rounded-md hover:bg-white/10 text-[#b8a78f] hover:text-[#f3ead8] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {!canAnswer ? (
        <p className="text-xs text-[#b8a78f]">
          Откройте вопрос главы (этап голосования), чтобы отправлять ответы за все 4 команды прямо с
          этого компьютера.
        </p>
      ) : (
        <div className="space-y-2.5">
          {room.teams.map((team) => {
            const currentDecision = team.decisions.find(
              (d) => d.chapterNumber === chapter.number
            );
            return (
              <div
                key={team.id}
                className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#120b0a] border border-white/5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: team.color }}
                  />
                  <span className="text-xs font-medium text-[#f3ead8] truncate">{team.name}</span>
                  {currentDecision && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {(['A', 'B', 'C'] as ChoiceKey[]).map((key) => {
                    const active = currentDecision?.choiceKey === key;
                    return (
                      <button
                        key={key}
                        onClick={() => submitTeamChoice(team.id, key, sampleJustifications[key])}
                        className={`w-8 h-7 rounded-md text-xs font-bold transition cursor-pointer ${
                          active
                            ? 'bg-[#c9a35b] text-[#140b09]'
                            : 'bg-[#221412] hover:bg-[#321c19] text-[#e5d5b7] border border-[#c9a35b]/20'
                        }`}
                      >
                        {key === 'A' ? 'А' : key === 'B' ? 'Б' : 'В'}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <button
            onClick={autoFillRemaining}
            className="w-full py-2 rounded-xl bg-[#2a1514] hover:bg-[#3c1b19] border border-[#c9a35b]/35 text-xs font-medium text-[#e0c387] transition cursor-pointer"
          >
            Быстро заполнить оставшиеся команды разными вариантами
          </button>
        </div>
      )}
    </div>
  );
};
