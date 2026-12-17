import React, { useState } from 'react';
import { ArrowLeft, Feather, LogIn, Users } from 'lucide-react';
import { fetchRoomState } from '../services/roomSync';
import { useGame } from '../context/GameContext';
import type { GameRoomState } from '../types/game';

export const TeamJoinScreen: React.FC = () => {
  const { enterHostMode, enterTeamMode, room } = useGame();

  const initialParamCode =
    new URLSearchParams(window.location.search).get('room')?.toUpperCase() || room.roomCode;

  const [codeInput, setCodeInput] = useState(initialParamCode);
  const [foundRoom, setFoundRoom] = useState<GameRoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFindRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) {
      setError('Введите код комнаты от ведущего.');
      return;
    }
    setLoading(true);
    const { state } = await fetchRoomState(cleaned);
    setLoading(false);
    if (!state) {
      setError(
        `Комната «${cleaned}» не найдена. Проверьте код у преподавателя или убедитесь, что вы подключены к тому же серверу.`
      );
      setFoundRoom(null);
      return;
    }
    setFoundRoom(state);
  };

  return (
    <div className="min-h-screen paper-texture bg-[#0d0807] text-[#f3ead8] flex flex-col justify-center px-4 py-10">
      <div className="max-w-xl w-full mx-auto">
        <button
          onClick={() => enterHostMode()}
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#b8a78f] hover:text-[#f3ead8] mb-6 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Вернуться на главный экран</span>
        </button>

        <div className="imperial-panel rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-[#c9a35b] text-xs uppercase tracking-[0.22em] mb-2">
            <Feather className="w-4 h-4" />
            <span>Режим команды · Онлайн-пара</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f6eedc]">
            Подключение к игровой комнате
          </h1>
          <p className="text-sm text-[#b8a78f] mt-2">
            Введите код комнаты, который показывает ведущий на экране, и выберите свою команду.
          </p>

          <form onSubmit={handleFindRoom} className="mt-6 flex gap-2.5">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              placeholder="Например, P7K4M"
              maxLength={8}
              className="flex-1 px-4 py-3 rounded-xl bg-[#120b0a] border border-[#c9a35b]/35 focus:border-[#e0c387] focus:outline-none font-mono text-lg tracking-[0.2em] uppercase text-[#f6eedc]"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#7a1e24] hover:bg-[#91242b] text-[#f6eedc] font-semibold text-sm border border-[#c9a35b]/45 transition cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? 'Поиск...' : 'Найти'}</span>
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs sm:text-sm text-rose-200">
              {error}
            </div>
          )}

          {foundRoom && (
            <div className="mt-6 pt-5 border-t border-[#c9a35b]/20">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#e0c387] mb-3">
                <Users className="w-4 h-4" />
                <span>Выберите вашу команду (комната {foundRoom.roomCode})</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {foundRoom.teams.map((team) => (
                  <button
                    key={team.id}
                    onClick={() => enterTeamMode(foundRoom.roomCode, team.id)}
                    className="p-4 rounded-xl bg-[#150d0c] hover:bg-[#241412] border border-[#c9a35b]/25 hover:border-[#e0c387] text-left transition cursor-pointer"
                    style={{ borderLeft: `4px solid ${team.color}` }}
                  >
                    <div className="text-[11px] uppercase tracking-wider text-[#b8a78f]">
                      Команда {team.slotIndex + 1}
                    </div>
                    <div className="font-display text-lg font-bold text-[#f6eedc] mt-0.5">
                      «{team.name}»
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
