export type ChoiceKey = 'A' | 'B' | 'C';

export type GamePhase =
  | 'start'
  | 'setup'
  | 'scene'
  | 'question'
  | 'consequences'
  | 'finale_stories'
  | 'finale_documentary'
  | 'winner';

export type ArchiveTag =
  | 'historical_fact'
  | 'artistic_reconstruction'
  | 'alternative_history';

export interface DialogueLine {
  speaker: string;
  role: string;
  text: string;
  mood?: 'neutral' | 'tense' | 'somber' | 'inspired';
  /** Optional portrait monogram or character id */
  characterId: 'pushkin' | 'delvig' | 'vyazemsky' | 'bulgarin' | 'zhukovsky' | 'gogol' | 'narrator';
}

export interface ChoiceOption {
  key: ChoiceKey;
  label: string;
  shortTitle: string;
  description: string;
  /** Branch identifier opened by this choice */
  branchId: string;
  branchName: string;
  /** Base consequence narrative */
  consequenceTitle: string;
  consequenceText: string;
  consequenceImpact: string;
  /** Dynamic echo added if team had a specific earlier branch */
  branchEchoes?: Record<string, string>;
  /** Historical scoring matrix entry */
  matrix: {
    historicalContext: string;
    realPushkinAction: string;
    evidenceLevel: 'Документально подтверждено' | 'Высокая историческая вероятность' | 'Историческая развилка (открытая интерпретация)';
    sequencePoints: number; // max contribution to 25
    alignmentPoints: number; // max contribution to 25
    editorialPoints: number; // max contribution to 20
    destinyPoints: number; // max contribution to 20
    note: string;
  };
  /** Archive item unlocked by choosing or completing this branch */
  unlockedArchiveId?: string;
}

export interface ChapterData {
  number: number;
  roman: string;
  title: string;
  dateLabel: string;
  location: string;
  image: string;
  newspaperHeadline: string;
  epigraphNote: string;
  narratorIntro: string;
  dialogues: DialogueLine[];
  /** Conditional extra scene note shown when teams carry prior branches */
  priorBranchReflections?: Record<string, string>;
  questionTitle: string;
  questionPrompt: string;
  teacherHint: string;
  choices: [ChoiceOption, ChoiceOption, ChoiceOption];
  chapterArchiveIds: string[];
}

export interface TeamDecision {
  chapterNumber: number;
  sceneId: string;
  choiceKey: ChoiceKey;
  branchId: string;
  branchName: string;
  timestamp: number;
  teamId: string;
  justification?: string;
}

export interface TeamState {
  id: string;
  slotIndex: number; // 0..3
  name: string;
  color: string;
  accentBg: string;
  decisions: TeamDecision[];
  /** Host can fine-tune justification bonus (0..10); null means auto-calculated */
  hostJustificationScore: number | null;
}

export interface ArchiveDocument {
  id: string;
  title: string;
  year: string;
  type: 'letter' | 'newspaper' | 'manuscript' | 'almanac' | 'journal' | 'portrait' | 'note';
  tag: ArchiveTag;
  chapterUnlocked: number;
  summary: string;
  content: string;
  sourceNote: string;
  image?: string;
}

export interface DocumentaryEvent {
  id: string;
  year: string;
  title: string;
  subtitle: string;
  description: string;
  historicalFact: string;
  image: string;
  relatedChapter: number;
}

export interface TimerState {
  durationSeconds: number;
  remainingSeconds: number;
  running: boolean;
  updatedAt: number;
}

export interface GameRoomState {
  roomCode: string;
  phase: GamePhase;
  currentChapterIndex: number; // 0..5
  teams: TeamState[];
  timer: TimerState;
  showTeacherHints: boolean;
  envelopeOpened: boolean;
  documentaryStep: number;
  createdAt: number;
  updatedAt: number;
}

export interface ScoreBreakdown {
  teamId: string;
  sequenceScore: number; // /25
  alignmentScore: number; // /25
  editorialScore: number; // /20
  destinyScore: number; // /20
  justificationScore: number; // /10
  totalScore: number; // /100
  accuracyPercent: number;
  routeTitle: string;
  alternativeEnding: string;
  routeSummary: string;
}
