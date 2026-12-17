import React from 'react';
import { X, BookOpen, Users, Scale, Archive, Monitor } from 'lucide-react';
import { useGame } from '../context/GameContext';

export const AboutModal: React.FC = () => {
  const { aboutOpen, setAboutOpen } = useGame();
  if (!aboutOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="imperial-panel relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl p-6 md:p-8">
        <button
          onClick={() => setAboutOpen(false)}
          className="absolute top-5 right-5 p-2 rounded-lg text-[#b8a78f] hover:text-[#f3ead8] hover:bg-white/5 transition cursor-pointer"
          aria-label="Закрыть"
        >
          <X className="w-5 h-5" />
        </button>

        <p className="text-xs tracking-[0.24em] uppercase text-[#c9a35b] mb-2">
          Об интерактивной игре
        </p>
        <h2 className="font-display text-2xl md:text-3xl font-bold text-[#f6eedc]">
          ПУШКИН: ИСТОРИЯ ОДНОГО ВЫБОРА
        </h2>
        <div className="gold-divider my-5" />

        <div className="space-y-5 text-sm md:text-base text-[#e5d5b7] leading-relaxed">
          <p>
            Это командная историческая визуальная новелла о{' '}
            <strong className="text-[#f6eedc]">
              Александре Сергеевиче Пушкине как писателе, журналисте, редакторе и медиаменеджере
            </strong>{' '}
            в 1830–1837 годах: от «Литературной газеты» Антона Дельвига и полемики с Булгариным до
            создания журнала «Современник».
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#130c0b] border border-[#c9a35b]/20">
              <div className="flex items-center gap-2 text-[#e0c387] font-semibold mb-1.5">
                <Users className="w-4 h-4" />
                <span>Четыре команды — один Пушкин</span>
              </div>
              <p className="text-xs md:text-sm text-[#b8a78f]">
                Все четыре команды играют за одного и того же Пушкина. Сцены и вопросы одинаковы, но
                выборы у каждой команды свои — рождаются четыре альтернативные биографии.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#130c0b] border border-[#c9a35b]/20">
              <div className="flex items-center gap-2 text-[#e0c387] font-semibold mb-1.5">
                <Monitor className="w-4 h-4" />
                <span>Удобно для онлайн-пары</span>
              </div>
              <p className="text-xs md:text-sm text-[#b8a78f]">
                Ведущий просто включает демонстрацию экрана. Игра состоит из 4 ключевых вопросов:
                команды обсуждают выбор голосом или в чате, ведущий отмечает ответы А/Б/В прямо на
                экране, после чего последствия открываются в сетке 2×2 одновременно.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#130c0b] border border-[#c9a35b]/20">
              <div className="flex items-center gap-2 text-[#e0c387] font-semibold mb-1.5">
                <Archive className="w-4 h-4" />
                <span>Исторический архив</span>
              </div>
              <p className="text-xs md:text-sm text-[#b8a78f]">
                По мере прохождения открываются документы эпохи с чёткой маркировкой: исторический
                факт, художественная реконструкция или альтернативный вариант событий.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#130c0b] border border-[#c9a35b]/20">
              <div className="flex items-center gap-2 text-[#e0c387] font-semibold mb-1.5">
                <Scale className="w-4 h-4" />
                <span>Историческая оценка (100 баллов)</span>
              </div>
              <p className="text-xs md:text-sm text-[#b8a78f]">
                После четырёх глав открывается документальный финал «Как было на самом деле». Побеждает
                команда, чей маршрут оказался наиболее близок к реальной биографии Пушкина по
                прозрачной 100-балльной матрице.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#241112] border border-[#7a1e24]/60 text-xs md:text-sm text-[#f3ead8]">
            <div className="flex items-center gap-2 font-semibold text-[#e0c387] mb-1">
              <BookOpen className="w-4 h-4" />
              <span>Формат «Вопрос–Ответ» на одном экране</span>
            </div>
            Никаких подключений по QR-кодам и сторонних устройств не требуется — всё управление
            проходит на одном экране ведущего.
          </div>
        </div>

        <div className="mt-7 flex justify-end">
          <button
            onClick={() => setAboutOpen(false)}
            className="px-6 py-2.5 rounded-lg bg-[#7a1e24] hover:bg-[#91242b] text-[#f6eedc] text-sm font-medium transition cursor-pointer"
          >
            Понятно
          </button>
        </div>
      </div>
    </div>
  );
};
