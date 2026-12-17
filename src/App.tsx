import React from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { StartScreen } from './components/StartScreen';
import { AboutModal } from './components/AboutModal';
import { SetupScreen } from './components/SetupScreen';
import { HostTopBar } from './components/HostTopBar';
import { SceneView } from './components/SceneView';
import { QuestionWaitingView } from './components/QuestionWaitingView';
import { ConsequencesGridView } from './components/ConsequencesGridView';
import { FinaleStoriesView } from './components/FinaleStoriesView';
import { FinaleDocumentaryView } from './components/FinaleDocumentaryView';
import { WinnerCeremonyView } from './components/WinnerCeremonyView';
import { ArchiveDrawer } from './components/ArchiveDrawer';
import { TestModeBar } from './components/TestModeBar';
import { TeamJoinScreen } from './components/TeamJoinScreen';
import { TeamPlayerView } from './components/TeamPlayerView';

const GameRouter: React.FC = () => {
  const { role, room } = useGame();

  if (role === 'join') {
    return (
      <>
        <TeamJoinScreen />
        <AboutModal />
      </>
    );
  }

  if (role === 'team') {
    return (
      <>
        <TeamPlayerView />
        <ArchiveDrawer />
      </>
    );
  }

  // Host Mode
  const showHostBar = room.phase !== 'start' && room.phase !== 'setup';

  return (
    <div className="min-h-screen bg-[#0d0807] text-[#f3ead8]">
      {showHostBar && <HostTopBar />}

      {room.phase === 'start' && <StartScreen />}
      {room.phase === 'setup' && <SetupScreen />}
      {room.phase === 'scene' && <SceneView />}
      {room.phase === 'question' && <QuestionWaitingView />}
      {room.phase === 'consequences' && <ConsequencesGridView />}
      {room.phase === 'finale_stories' && <FinaleStoriesView />}
      {room.phase === 'finale_documentary' && <FinaleDocumentaryView />}
      {room.phase === 'winner' && <WinnerCeremonyView />}

      <ArchiveDrawer />
      <AboutModal />
    </div>
  );
};

export function App() {
  return (
    <GameProvider>
      <GameRouter />
    </GameProvider>
  );
}

export default App;
