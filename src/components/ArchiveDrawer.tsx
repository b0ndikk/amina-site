import React, { useState } from 'react';
import { Archive, BookOpen, FileText, Lock, Newspaper, ScrollText, X } from 'lucide-react';
import { ARCHIVE_DOCUMENTS } from '../data/archive';
import { useGame } from '../context/GameContext';
import type { ArchiveTag } from '../types/game';

const TAG_META: Record<ArchiveTag, { label: string; className: string }> = {
  historical_fact: {
    label: 'Исторический факт',
    className: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
  },
  artistic_reconstruction: {
    label: 'Художественная реконструкция',
    className: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
  },
  alternative_history: {
    label: 'Альтернативный вариант событий',
    className: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
  },
};

export const ArchiveDrawer: React.FC = () => {
  const { room, archiveOpen, setArchiveOpen } = useGame();
  const [filter, setFilter] = useState<'all' | ArchiveTag>('all');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  if (!archiveOpen) return null;

  const isFinale =
    room.phase === 'finale_stories' ||
    room.phase === 'finale_documentary' ||
    room.phase === 'winner';

  const unlockedChapterNum = isFinale ? 4 : room.currentChapterIndex + 1;

  const visibleDocs = ARCHIVE_DOCUMENTS.filter((doc) =>
    filter === 'all' ? true : doc.tag === filter
  );

  const selectedDoc =
    ARCHIVE_DOCUMENTS.find((d) => d.id === selectedDocId) ||
    visibleDocs.find((d) => d.chapterUnlocked <= unlockedChapterNum) ||
    ARCHIVE_DOCUMENTS[0];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'newspaper':
        return <Newspaper className="w-4 h-4 text-[#c9a35b]" />;
      case 'almanac':
      case 'journal':
        return <BookOpen className="w-4 h-4 text-[#c9a35b]" />;
      case 'letter':
      case 'manuscript':
        return <ScrollText className="w-4 h-4 text-[#c9a35b]" />;
      default:
        return <FileText className="w-4 h-4 text-[#c9a35b]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-4xl h-full bg-[#120b0a] border-l border-[#c9a35b]/30 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-[#c9a35b]/20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Archive className="w-5 h-5 text-[#c9a35b]" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#f6eedc]">
                Архив эпохи · Документы и свидетельства
              </h2>
              <p className="text-xs text-[#b8a78f]">
                Открываются по мере прохождения глав · Чёткое разделение фактов и реконструкций
              </p>
            </div>
          </div>

          <button
            onClick={() => setArchiveOpen(false)}
            className="p-2 rounded-lg hover:bg-white/10 text-[#b8a78f] hover:text-[#f6eedc] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tag Filters */}
        <div className="px-5 py-3 border-b border-[#c9a35b]/15 flex flex-wrap gap-2 bg-[#160d0b]">
          {(
            [
              { id: 'all', label: 'Все материалы' },
              { id: 'historical_fact', label: 'Исторический факт' },
              { id: 'artistic_reconstruction', label: 'Художественная реконструкция' },
              { id: 'alternative_history', label: 'Альтернативный вариант' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#7a1e24] text-[#f6eedc] border border-[#c9a35b]/50'
                  : 'bg-[#1d1210] text-[#b8a78f] hover:text-[#f3ead8] border border-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Split View: Document List + Vintage Parchment Reader */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 border-r border-[#c9a35b]/15 overflow-y-auto p-4 space-y-2.5">
            {visibleDocs.map((doc) => {
              const unlocked = doc.chapterUnlocked <= unlockedChapterNum;
              const isSelected = selectedDoc?.id === doc.id && unlocked;
              const tagInfo = TAG_META[doc.tag];

              return (
                <button
                  key={doc.id}
                  disabled={!unlocked}
                  onClick={() => unlocked && setSelectedDocId(doc.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition ${
                    !unlocked
                      ? 'bg-[#140c0b]/60 border-white/5 opacity-55 cursor-not-allowed'
                      : isSelected
                        ? 'bg-[#281513] border-[#c9a35b]/60 cursor-pointer'
                        : 'bg-[#180f0d] hover:bg-[#221311] border-white/10 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#c9a35b] font-medium">
                      {unlocked ? getTypeIcon(doc.type) : <Lock className="w-3.5 h-3.5" />}
                      <span>{doc.year}</span>
                    </span>
                    <span className="text-[10px] text-[#b8a78f]">Глава {doc.chapterUnlocked}</span>
                  </div>

                  <div className="font-display font-semibold text-sm text-[#f6eedc] leading-snug">
                    {unlocked ? doc.title : `Засекречено до Главы ${doc.chapterUnlocked}`}
                  </div>

                  {unlocked && (
                    <div className="mt-2">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] border ${tagInfo.className}`}
                      >
                        {tagInfo.label}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="md:col-span-7 overflow-y-auto p-5 sm:p-6 bg-[#0e0807]">
            {selectedDoc && selectedDoc.chapterUnlocked <= unlockedChapterNum ? (
              <div className="parchment-card rounded-2xl p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <span className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6b3a24]">
                    Архив · {selectedDoc.year}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                      selectedDoc.tag === 'historical_fact'
                        ? 'bg-emerald-900 text-emerald-100 border-emerald-700'
                        : selectedDoc.tag === 'artistic_reconstruction'
                          ? 'bg-amber-900 text-amber-100 border-amber-700'
                          : 'bg-rose-900 text-rose-100 border-rose-700'
                    }`}
                  >
                    {TAG_META[selectedDoc.tag].label}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold text-[#211512] leading-snug mb-3">
                  {selectedDoc.title}
                </h3>

                {selectedDoc.image && (
                  <div className="rounded-xl overflow-hidden border border-[#5c3c1c]/30 mb-4">
                    <img
                      src={selectedDoc.image}
                      alt={selectedDoc.title}
                      className="w-full h-44 object-cover"
                    />
                  </div>
                )}

                <p className="font-serif-body text-lg font-semibold text-[#3a2218] mb-3 leading-snug">
                  {selectedDoc.summary}
                </p>

                <div className="h-px bg-[#5c3c1c]/25 my-4" />

                <p className="font-serif-body text-lg text-[#2a1a14] leading-relaxed">
                  {selectedDoc.content}
                </p>

                <div className="mt-6 pt-3 border-t border-[#5c3c1c]/25 text-xs italic text-[#5c3c1c]">
                  {selectedDoc.sourceNote}
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#b8a78f]">
                Выберите открытый архивный документ слева.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
