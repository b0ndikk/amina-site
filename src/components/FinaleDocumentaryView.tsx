import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2, Trophy } from 'lucide-react';
import { DOCUMENTARY_TIMELINE } from '../data/documentary';
import { useGame } from '../context/GameContext';

export const FinaleDocumentaryView: React.FC = () => {
  const { room, setDocumentaryStep, setPhase, setEnvelopeOpened } = useGame();
  const activeStep = Math.max(
    0,
    Math.min(DOCUMENTARY_TIMELINE.length - 1, room.documentaryStep)
  );
  const currentEvent = DOCUMENTARY_TIMELINE[activeStep];
  const isLast = activeStep === DOCUMENTARY_TIMELINE.length - 1;

  const handleGoWinner = () => {
    setEnvelopeOpened(false);
    setPhase('winner');
  };

  return (
    <div className="min-h-[calc(100vh-56px)] paper-texture bg-[#0d0807] pb-20 px-4 sm:px-8 pt-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <button
            onClick={() => setPhase('finale_stories')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#b8a78f] hover:text-[#f3ead8] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>К четырём альтернативным историям</span>
          </button>

          <span className="px-3.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-xs uppercase tracking-[0.2em] text-emerald-300">
            Документальная хронология · Исторические факты
          </span>
        </div>

        <div className="text-center max-w-3xl mx-auto mb-8">
          <p className="text-xs uppercase tracking-[0.28em] text-[#c9a35b] mb-2">
            Четыре версии. Одна реальность.
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#f6eedc]">
            КАК БЫЛО НА САМОМ ДЕЛЕ
          </h1>
        </div>

        {/* Interactive Timeline Stepper */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-7">
          {DOCUMENTARY_TIMELINE.map((ev, idx) => {
            const active = idx === activeStep;
            const passed = idx < activeStep;
            return (
              <button
                key={ev.id}
                onClick={() => setDocumentaryStep(idx)}
                className={`flex-1 min-w-[140px] p-3 rounded-xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-[#2a1315] border-[#e0c387] shadow-[0_0_24px_rgba(201,163,91,0.2)]'
                    : passed
                      ? 'bg-[#17110f] border-emerald-500/30 hover:border-[#c9a35b]/50'
                      : 'bg-[#140c0b] border-white/10 hover:border-[#c9a35b]/35'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] text-[#c9a35b] font-semibold">
                  <span>{ev.year}</span>
                  {passed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <div className="font-display text-xs sm:text-sm font-semibold text-[#f6eedc] line-clamp-2 mt-1">
                  {ev.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Featured Documentary Card */}
        <motion.div
          key={currentEvent.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="imperial-panel rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 mb-8"
        >
          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[380px]">
            <img
              src={currentEvent.image}
              alt={currentEvent.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d0807] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#130c0b]" />
            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#0d0807]/85 border border-[#c9a35b]/45 text-xs font-semibold text-[#e0c387]">
              {currentEvent.year}
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <div className="text-xs uppercase tracking-[0.22em] text-[#c9a35b] mb-2">
                Эпизод {activeStep + 1} из {DOCUMENTARY_TIMELINE.length} · {currentEvent.subtitle}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f6eedc] mb-4">
                {currentEvent.title}
              </h2>
              <p className="font-serif-body text-xl sm:text-2xl text-[#f3ead8]/95 leading-relaxed">
                {currentEvent.description}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-950/35 border border-emerald-500/30 flex items-start gap-3">
              <BookOpenCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-emerald-100/90">
                <strong className="text-emerald-300">Документальное основание:</strong>{' '}
                {currentEvent.historicalFact}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Navigation Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            disabled={activeStep === 0}
            onClick={() => setDocumentaryStep(Math.max(0, activeStep - 1))}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl border text-sm transition ${
              activeStep === 0
                ? 'border-white/5 text-[#665b4f] cursor-not-allowed'
                : 'border-[#c9a35b]/30 bg-[#180f0d] hover:bg-[#241512] text-[#e5d5b7] cursor-pointer'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Предыдущее событие</span>
          </button>

          {!isLast ? (
            <button
              onClick={() => setDocumentaryStep(activeStep + 1)}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#7a1e24] hover:bg-[#91242b] text-[#f6eedc] font-semibold tracking-[0.12em] uppercase text-sm border border-[#c9a35b]/50 transition cursor-pointer"
            >
              <span>Следующее событие ({activeStep + 2}/{DOCUMENTARY_TIMELINE.length})</span>
              <ArrowRight className="w-4 h-4 text-[#e0c387]" />
            </button>
          ) : (
            <button
              onClick={handleGoWinner}
              className="inline-flex items-center gap-3 px-9 py-4 rounded-xl bg-gradient-to-r from-[#7a1e24] via-[#91242b] to-[#68171c] hover:from-[#91242b] hover:to-[#7a1e24] text-[#f6eedc] font-semibold tracking-[0.16em] uppercase text-sm sm:text-base border border-[#e0c387]/65 shadow-[0_14px_40px_rgba(122,30,36,0.65)] transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Trophy className="w-5 h-5 text-[#e0c387]" />
              <span>ОБЪЯВИТЬ ПОБЕДИТЕЛЯ</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
