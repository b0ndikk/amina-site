import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Feather, Play } from 'lucide-react';
import { useGame } from '../context/GameContext';

export const StartScreen: React.FC = () => {
  const { setPhase, setAboutOpen, room } = useGame();

  const hasProgress = room.teams.some((t) => t.decisions.length > 0);

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[#0d0807]">
      {/* Fullscreen Hero Illustration */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/hero-pushkin.jpg"
          alt="Александр Сергеевич Пушкин за письменным столом в Петербурге XIX века"
          className="w-full h-full object-cover object-center scale-105 opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0807] via-[#0d0807]/65 to-[#1b0b0c]/55" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0807]/90 via-transparent to-[#0d0807]/85" />
      </div>

      {/* Top Vintage Header Strip */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 border-b border-[#c9a35b]/15 backdrop-blur-sm bg-[#0d0807]/40">
        <div className="flex items-center gap-3 text-[#e0c387]">
          <Feather className="w-5 h-5 text-[#c9a35b]" />
          <span className="text-xs tracking-[0.26em] uppercase font-medium">
            Санкт-Петербург · 1830–1837
          </span>
        </div>
        <span className="text-xs text-[#b8a78f] hidden sm:inline">
          Онлайн-пара · 4 команды · 4 вопроса
        </span>
      </header>

      {/* Center Hero Title */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-12 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#c9a35b]/35 bg-[#221210]/80 text-[#e0c387] text-xs tracking-[0.22em] uppercase mb-7"
        >
          <span>Интерактивная историческая новелла · 4 команды · 1 судьба</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="font-display text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight text-[#f6eedc] leading-[1.08] drop-shadow-[0_6px_28px_rgba(0,0,0,0.8)]"
        >
          ПУШКИН:
          <span className="block text-[#e0c387] mt-2">
            ИСТОРИЯ ОДНОГО ВЫБОРА
          </span>
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, delay: 0.25 }}
          className="gold-divider w-64 md:w-96 my-7"
        />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.35 }}
          className="font-serif-body italic text-2xl sm:text-3xl text-[#f3ead8]/95 max-w-2xl leading-snug"
        >
          «Что, если бы одно решение изменило историю?»
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.45 }}
          className="mt-4 text-sm sm:text-base text-[#b8a78f] max-w-2xl leading-relaxed"
        >
          Одна жизнь. Четыре команды. Четыре судьбоносных выбора. Но только одна история стала
          реальностью. Пройдите путь Александра Сергеевича Пушкина как писателя, журналиста,
          редактора и создателя «Современника».
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            onClick={() => setPhase('setup')}
            className="group inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-[#7a1e24] via-[#8f232b] to-[#68171c] hover:from-[#8f232b] hover:to-[#7a1e24] text-[#f6eedc] font-semibold tracking-[0.14em] uppercase text-sm md:text-base border border-[#c9a35b]/50 shadow-[0_12px_35px_rgba(122,30,36,0.55)] transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current text-[#e0c387]" />
            <span>{hasProgress ? 'ПРОДОЛЖИТЬ / НАСТРОЙКА' : 'НАЧАТЬ ИСТОРИЮ'}</span>
          </button>

          <button
            onClick={() => setAboutOpen(true)}
            className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl border border-[#c9a35b]/35 bg-[#180f0d]/80 hover:bg-[#261613] text-[#e0c387] font-medium tracking-[0.14em] uppercase text-sm md:text-base transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>ОБ ИГРЕ</span>
          </button>
        </motion.div>
      </main>

      {/* Bottom Atmospheric Strip */}
      <footer className="relative z-10 px-6 md:px-12 py-4 border-t border-[#c9a35b]/15 bg-[#0d0807]/60 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3 text-xs text-[#b8a78f]">
        <span>«Литературная газета» · «Северные цветы» · «Современник» · 1830–1837</span>
        <span className="text-[#c9a35b]/80">
          Формат «Вопрос–Ответ» на одном экране · Идеально для демонстрации на онлайн-паре
        </span>
      </footer>
    </div>
  );
};
