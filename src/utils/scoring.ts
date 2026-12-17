import { CHAPTERS } from '../data/chapters';
import type { ChoiceOption, ScoreBreakdown, TeamState } from '../types/game';

export function getChoiceForChapter(
  team: TeamState,
  chapterNumber: number
): ChoiceOption | null {
  const decision = team.decisions.find((d) => d.chapterNumber === chapterNumber);
  if (!decision) return null;
  const chapter = CHAPTERS.find((c) => c.number === chapterNumber);
  if (!chapter) return null;
  return chapter.choices.find((c) => c.key === decision.choiceKey) ?? null;
}

/**
 * Evaluates a team's written justifications automatically (0..10 pts),
 * unless the Host manually sets a custom score in the scoring panel.
 */
export function computeAutoJustificationScore(team: TeamState): number {
  if (team.decisions.length === 0) return 0;
  let points = 0;
  let withText = 0;
  for (const d of team.decisions) {
    const text = (d.justification || '').trim();
    if (text.length >= 25) {
      withText += 1;
      points += 1.7;
    } else if (text.length >= 8) {
      withText += 1;
      points += 1.2;
    } else {
      // Base credit for participating in oral/classroom team discussion even if text field left empty
      points += 0.9;
    }
  }
  const rounded = Math.round(points);
  if (withText === 0) return Math.min(6, Math.max(4, rounded));
  return Math.min(10, Math.max(5, rounded));
}

/**
 * Synthesizes a unique narrative title, summary, and alternative ending
 * based on the team's exact 6-chapter decision trail.
 */
function synthesizeTeamRoute(team: TeamState): {
  routeTitle: string;
  routeSummary: string;
  alternativeEnding: string;
} {
  const branches = new Set(team.decisions.map((d) => d.branchId));

  const isHistoricalCore =
    branches.has('ch1_alliance_polemic') &&
    branches.has('ch2_almanac_duty') &&
    branches.has('ch3_synthesis');

  const isPublisherDriven =
    branches.has('ch1_own_press') ||
    branches.has('ch3_synthesis') ||
    branches.has('ch3_mass_market');

  const isArtistDriven =
    branches.has('ch1_pure_art') ||
    branches.has('ch2_solo_path') ||
    branches.has('ch3_high_lit');

  const isDiplomaticOrRetreat =
    branches.has('ch3_mass_market') ||
    branches.has('ch4_compromise') ||
    branches.has('ch4_retreat_attempt');

  if (isHistoricalCore && branches.has('ch4_honor_end')) {
    return {
      routeTitle: 'Путь подлинного «Современника»',
      routeSummary:
        'Ваша версия Пушкина прошла через союз с Дельвигом, открытую полемику с Булгариным, выпуск прощальных «Северных цветов», историко-редакторское становление и создание многоголосного «Современника».',
      alternativeEnding:
        'Эта биография почти в точности совпала с документальной историей: независимый редактор и поэт, оставшийся верным слову и чести до последнего дня января 1837 года.',
    };
  }

  if (isPublisherDriven && !isArtistDriven) {
    return {
      routeTitle: 'Медиаменеджер Российской империи',
      routeSummary:
        'Ваша команда сделала ставку на системную издательскую стратегию: от ранней борьбы за самостоятельный печатный орган до реформы редакции и создания журнала нового типа.',
      alternativeEnding:
        branches.has('ch4_honor_end')
          ? 'В этой версии Пушкин предстаёт прежде всего архитектором русской журналистики, не отступившим перед цензурой и долгом до роковой зимы 1837 года.'
          : 'Даже при попытке смягчить удар в 1837 году ваша версия показала Пушкина как дальновидного издателя, опередившего возможности своей эпохи.',
    };
  }

  if (isArtistDriven) {
    return {
      routeTitle: 'Уединённый мастер слова',
      routeSummary:
        'Ваш Пушкин стремился сберечь творческое уединение, отдавая приоритет прозе, поэзии и личным замыслам над журнальными бурями Петербурга.',
      alternativeEnding:
        'В альтернативной линии он меньше погружён в газетные схватки, но историческая реальность 1830-х всё равно настигает его: в николаевскую эпоху невозможно было остаться вне общества, печати и вопросов чести.',
    };
  }

  if (isDiplomaticOrRetreat) {
    return {
      routeTitle: 'Осторожный стратег в эпоху цензуры',
      routeSummary:
        'Ваша команда искала равновесие между достоинством, финансовым выживанием и попыткой избежать разрушительных столкновений с печатью и светом.',
      alternativeEnding:
        'Эта альтернативная биография проверяет исторический вопрос «что, если бы удалось отступить?» — и тем ярче подчёркивает, почему реальный Пушкин не смог и не захотел принять компромисс в январе 1837 года.',
    };
  }

  return {
    routeTitle: 'Хроника сложных развилок',
    routeSummary:
      'Ваш Пушкин сочетал верность литературному кругу с поиском собственного пути между творчеством, полемикой и издательским делом.',
    alternativeEnding:
      'Ваш маршрут создал живую альтернативную биографию поэта-редактора, где каждый выбор менял тональность эпохи, но неизбежно вел к главному испытанию зимы 1836–1837 годов.',
  };
}

export function evaluateTeamScore(team: TeamState): ScoreBreakdown {
  let sequenceScore = 0;
  let alignmentScore = 0;
  let editorialScore = 0;
  let destinyScore = 0;

  for (const chapter of CHAPTERS) {
    const choice = getChoiceForChapter(team, chapter.number);
    if (!choice) continue;
    sequenceScore += choice.matrix.sequencePoints;
    alignmentScore += choice.matrix.alignmentPoints;
    editorialScore += choice.matrix.editorialPoints;
    destinyScore += choice.matrix.destinyPoints;
  }

  // Clamp to exact rubric maxima: 25, 25, 20, 20, 10
  sequenceScore = Math.min(25, sequenceScore);
  alignmentScore = Math.min(25, alignmentScore);
  editorialScore = Math.min(20, editorialScore);
  destinyScore = Math.min(20, destinyScore);

  const justificationScore =
    team.hostJustificationScore !== null
      ? Math.min(10, Math.max(0, team.hostJustificationScore))
      : computeAutoJustificationScore(team);

  const totalScore =
    sequenceScore +
    alignmentScore +
    editorialScore +
    destinyScore +
    justificationScore;

  // Historical accuracy % based on the 90 historical points
  const historicalPart = sequenceScore + alignmentScore + editorialScore + destinyScore;
  const accuracyPercent = Math.round((historicalPart / 90) * 100);

  const route = synthesizeTeamRoute(team);

  return {
    teamId: team.id,
    sequenceScore,
    alignmentScore,
    editorialScore,
    destinyScore,
    justificationScore,
    totalScore,
    accuracyPercent,
    ...route,
  };
}

export function rankTeams(teams: TeamState[]): Array<{
  team: TeamState;
  score: ScoreBreakdown;
  rank: number;
}> {
  const evaluated = teams.map((team) => ({
    team,
    score: evaluateTeamScore(team),
  }));

  evaluated.sort((a, b) => {
    if (b.score.totalScore !== a.score.totalScore) {
      return b.score.totalScore - a.score.totalScore;
    }
    return b.score.accuracyPercent - a.score.accuracyPercent;
  });

  return evaluated.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}
