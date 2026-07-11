import { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  AppState,
  type AppStateStatus,
  BackHandler,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { Question } from '@/types';
import { getProfile } from '@/state/profiles';
import { loadProgress, loseLife, recordLevelResult } from '@/state/progress';
import {
  beginAttempt,
  clearAttempt,
  markAnswered,
  reconcileAttempt,
} from '@/state/attempt';
import { flushStorage } from '@/state/storage';
import {
  buildLevels,
  drawQuestionsForLevel,
  TIER_TIME_FACTOR,
} from '@/data/levels';
import {
  LIFE_LOST_ON_ABANDON,
  LIFE_LOST_ON_FAIL,
  PASS_THRESHOLD,
  TIER_POINTS,
} from '@/config/gameRules';
import { shuffleArray } from '@/utils/shuffle';
import { useLocale } from '@/i18n/LocaleContext';
import { pauseMusic, resumeMusic, sfx } from '@/audio/audio';
import { useTimer } from '@/hooks/useTimer';
import { Button } from '@/components/ui/Button';
import { LivesDisplay } from '@/components/ui/LivesDisplay';
import { PressableScale } from '@/components/ui/PressableScale';
import { GameMap } from '@/components/GameMap/GameMap';
import { colors, fonts } from '@/theme/tokens';
import { Timer } from './Timer';
import { QuestionCard } from './QuestionCard';
import { ResultScreen } from './ResultScreen';
import { GameOverScreen } from './GameOverScreen';

const TIMED_OUT = '__timeout__';
const KEEP_AWAKE_TAG = 'level-quiz';
/** Quiz panel tucks up (web: 420ms cubic-bezier). */
const LIFT_MS = 420;
/** Brief restore before results (web: 480ms). */
const RESTORE_MS = 480;
/** How far the quiz shell slides off-screen while the map is the focus. */
const QUIZ_LIFT_PCT = -0.82;

interface AttemptOutcome {
  passed: boolean;
  bonusLifeAwarded: boolean;
  gameOver: boolean;
  livesLeft: number;
}

type CompletionPhase = 'idle' | 'lifting' | 'moving' | 'restoring';

function starsFor(correct: number, total: number): number {
  if (correct < PASS_THRESHOLD) return 0;
  const range = total - PASS_THRESHOLD;
  if (range <= 0) return 3;
  return Math.min(3, 1 + Math.round(((correct - PASS_THRESHOLD) / range) * 2));
}

function prepareQuestions(questions: Question[]): Question[] {
  return questions.map((q) =>
    q.type === 'multiple-choice' ? { ...q, options: shuffleArray(q.options) } : q,
  );
}

export function LevelGame({
  profileId,
  levelId,
}: {
  profileId: string;
  levelId: number;
}) {
  const router = useRouter();
  const { ui } = useLocale();
  const { height: windowHeight } = useWindowDimensions();
  const profile = getProfile(profileId);
  const levelNumber = levelId;

  // Quiz shell animation: tuck up so the map + pawn hop are the focus (web parity).
  const quizLift = useSharedValue(0);
  const quizOpacity = useSharedValue(1);
  const quizScale = useSharedValue(1);
  const mapReveal = useSharedValue(0);

  const levels = profile ? buildLevels() : [];
  const level = levels.find((l) => l.id === levelNumber);

  const [init] = useState(() => {
    if (!profile || !level) return { valid: false as const };
    const snapshot = loadProgress(profileId);
    const reconcile = reconcileAttempt(profileId);
    const current = loadProgress(profileId);
    const drawn = drawQuestionsForLevel(
      profileId,
      levelNumber,
      reconcile.lastQuestionIds ?? [],
    );
    beginAttempt(profileId, levelNumber, drawn.map((q) => q.id));
    return {
      valid: true as const,
      reconcile,
      unlockedSnapshot: snapshot.unlockedLevel,
      initialLives: current.lives,
      initialQuestions: prepareQuestions(drawn),
    };
  });

  const [questions, setQuestions] = useState<Question[]>(
    init.valid ? init.initialQuestions : [],
  );

  const timeFactor = TIER_TIME_FACTOR[level?.tier ?? 'easy'];
  const timeFor = (q: Question) => Math.max(8, Math.round(q.timerSeconds * timeFactor));

  const [index, setIndex] = useState(0);
  const [answeredId, setAnsweredId] = useState<string | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);
  const [outcome, setOutcome] = useState<AttemptOutcome | null>(null);
  const [lives, setLives] = useState(init.valid ? init.initialLives : 0);
  const [showAbandonBanner, setShowAbandonBanner] = useState(
    init.valid ? init.reconcile.penalized && !init.reconcile.gameOver : false,
  );
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const [completionPhase, setCompletionPhase] = useState<CompletionPhase>('idle');
  const [transitionPawnLevel, setTransitionPawnLevel] = useState(levelNumber);
  /** Snapshot progress once when hop starts — avoid loadProgress every render. */
  const [transitionProgress, setTransitionProgress] = useState<ReturnType<
    typeof loadProgress
  > | null>(null);
  const lockedRef = useRef(false);
  const lastTickHaptic = useRef<number | null>(null);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const question = questions[index];
  const transitioning = completionPhase !== 'idle';

  useEffect(() => {
    if (!showAbandonBanner) return;
    const timer = setTimeout(() => setShowAbandonBanner(false), 3000);
    return () => clearTimeout(timer);
  }, [showAbandonBanner]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
      void deactivateKeepAwake(KEEP_AWAKE_TAG);
    };
  }, []);

  // Keep the screen awake while actively answering questions.
  useEffect(() => {
    const activeQuiz =
      !finished && !transitioning && answeredId === null && Boolean(question) && appActive;
    if (activeQuiz) {
      void activateKeepAwakeAsync(KEEP_AWAKE_TAG);
    } else {
      void deactivateKeepAwake(KEEP_AWAKE_TAG);
    }
  }, [finished, transitioning, answeredId, question, appActive]);

  useEffect(() => {
    const onChange = (next: AppStateStatus) => {
      const active = next === 'active';
      setAppActive(active);
      if (!active) {
        pauseMusic();
        void flushStorage();
      } else {
        resumeMusic();
      }
    };
    const sub = AppState.addEventListener('change', onChange);
    return () => sub.remove();
  }, []);

  const handleAnswer = useCallback(
    (optionId: string) => {
      if (lockedRef.current || !question || !level || transitioning) return;
      lockedRef.current = true;
      setAnsweredId(optionId);
      const isCorrect = optionId === question.correctOptionId;
      if (isCorrect) {
        sfx.correct();
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        sfx.wrong();
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }

      const next = [...results, isCorrect];
      setResults(next);
      markAnswered(profileId, next.length);

      if (next.length === questions.length) {
        clearAttempt(profileId);
        const correct = next.filter(Boolean).length;
        if (correct >= PASS_THRESHOLD) {
          const { progress, bonusLifeAwarded } = recordLevelResult(
            profileId,
            level.id,
            starsFor(correct, questions.length),
            levels.length,
          );
          setLives(progress.lives);
          setOutcome({
            passed: true,
            bonusLifeAwarded,
            gameOver: false,
            livesLeft: progress.lives,
          });
        } else {
          const { progress, gameOver } = loseLife(profileId, LIFE_LOST_ON_FAIL);
          setLives(progress.lives);
          setOutcome({
            passed: false,
            bonusLifeAwarded: false,
            gameOver,
            livesLeft: progress.lives,
          });
        }
      }
    },
    [question, results, questions.length, profileId, level, levels.length, transitioning],
  );

  const timerRunning =
    answeredId === null &&
    !finished &&
    !transitioning &&
    Boolean(question) &&
    appActive;

  const { remaining, fraction, reset } = useTimer({
    seconds: question ? timeFor(question) : 20,
    running: timerRunning,
    onExpire: () => handleAnswer(TIMED_OUT),
  });

  // Urgency haptics in the last 3 seconds (once per whole second).
  useEffect(() => {
    if (!timerRunning) {
      lastTickHaptic.current = null;
      return;
    }
    if (remaining <= 3 && remaining > 0 && lastTickHaptic.current !== remaining) {
      lastTickHaptic.current = remaining;
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [remaining, timerRunning]);

  useEffect(() => {
    lockedRef.current = false;
    setAnsweredId(null);
    lastTickHaptic.current = null;
    if (question) reset(timeFor(question));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, question, reset]);

  const goToMap = useCallback(
    (params?: { notice?: string; justCompleted?: string }) => {
      router.replace({
        pathname: '/play/[profileId]',
        params: { profileId, ...params },
      });
    },
    [profileId, router],
  );

  useEffect(() => {
    if (!init.valid || !profile || !level) {
      goToMap();
      return;
    }
    if (init.reconcile.gameOver) {
      goToMap({ notice: 'gameOver' });
      return;
    }
    if (levelNumber !== init.unlockedSnapshot) {
      goToMap();
    }
  }, [init, profile, level, levelNumber, goToMap]);

  const quitToMap = useCallback(() => {
    if (completionPhase !== 'idle') return;
    if (outcome === null) {
      clearAttempt(profileId);
      if (results.length > 0) {
        const { gameOver } = loseLife(profileId, LIFE_LOST_ON_ABANDON);
        goToMap({ notice: gameOver ? 'gameOver' : 'lifeLost' });
        return;
      }
    }
    goToMap();
  }, [completionPhase, outcome, profileId, results.length, goToMap]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      quitToMap();
      return true;
    });
    return () => sub.remove();
  }, [quitToMap]);

  if (!init.valid || !profile || !level) {
    return null;
  }
  if (init.reconcile.gameOver || levelNumber !== init.unlockedSnapshot) {
    return null;
  }

  const isLast = index === questions.length - 1;
  const correctCount = results.filter(Boolean).length;

  const quizShellStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: quizLift.value * windowHeight },
      { scale: quizScale.value },
    ],
    opacity: quizOpacity.value,
  }));

  const mapRevealStyle = useAnimatedStyle(() => ({
    opacity: mapReveal.value,
    transform: [{ scale: 0.97 + 0.03 * mapReveal.value }],
  }));

  const tuckQuizAway = useCallback(() => {
    const ease = Easing.bezier(0.22, 1, 0.36, 1);
    quizLift.value = withTiming(QUIZ_LIFT_PCT, { duration: LIFT_MS, easing: ease });
    quizScale.value = withTiming(0.86, { duration: LIFT_MS, easing: ease });
    quizOpacity.value = withTiming(0.12, { duration: 260, easing: Easing.out(Easing.ease) });
    mapReveal.value = withTiming(1, { duration: 360, easing: Easing.out(Easing.ease) });
  }, [mapReveal, quizLift, quizOpacity, quizScale]);

  const restoreQuizShell = useCallback(() => {
    quizLift.value = withTiming(0, { duration: RESTORE_MS, easing: Easing.out(Easing.cubic) });
    quizScale.value = withTiming(1, { duration: RESTORE_MS, easing: Easing.out(Easing.cubic) });
    quizOpacity.value = withTiming(1, { duration: RESTORE_MS });
    mapReveal.value = withTiming(0, { duration: 280 });
  }, [mapReveal, quizLift, quizOpacity, quizScale]);

  const finishCompletionTransition = useCallback(() => {
    setCompletionPhase((phase) => {
      if (phase === 'restoring' || phase === 'idle') return phase;
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
      restoreQuizShell();
      transitionTimerRef.current = setTimeout(() => {
        setFinished(true);
        setCompletionPhase('idle');
        setTransitionProgress(null);
        quizLift.value = 0;
        quizScale.value = 1;
        quizOpacity.value = 1;
        mapReveal.value = 0;
      }, RESTORE_MS);
      return 'restoring';
    });
  }, [mapReveal, quizLift, quizOpacity, quizScale, restoreQuizShell]);

  const goNext = () => {
    if (completionPhase !== 'idle') return;
    if (isLast) {
      // Passed levels: tuck the quiz away, show map hop, then results (web parity).
      if (outcome?.passed && level.id < levels.length) {
        lockedRef.current = true;
        // Snapshot progress + mount lite map *before* animating so we don't
        // thrash the JS thread mid-tuck with a full 100-node tree.
        setTransitionProgress(loadProgress(profileId));
        setTransitionPawnLevel(level.id);
        setCompletionPhase('lifting');
        // Let the lite map paint one frame, then tuck + hop.
        requestAnimationFrame(() => {
          tuckQuizAway();
          transitionTimerRef.current = setTimeout(() => {
            setCompletionPhase('moving');
            setTransitionPawnLevel(level.id + 1);
            // Slightly longer than PAWN_MOVE_MS so the slide finishes first.
            transitionTimerRef.current = setTimeout(() => {
              finishCompletionTransition();
            }, 850);
          }, LIFT_MS);
        });
      } else {
        setFinished(true);
      }
    } else {
      setIndex((i) => i + 1);
    }
  };

  const replay = () => {
    lockedRef.current = false;
    const drawn = drawQuestionsForLevel(
      profileId,
      levelNumber,
      questions.map((q) => q.id),
    );
    beginAttempt(profileId, levelNumber, drawn.map((q) => q.id));
    const fresh = prepareQuestions(drawn);
    setQuestions(fresh);
    setResults([]);
    setAnsweredId(null);
    setFinished(false);
    setOutcome(null);
    setCompletionPhase('idle');
    setTransitionPawnLevel(levelNumber);
    setTransitionProgress(null);
    setIndex(0);
    reset(timeFor(fresh[0]));
  };

  if (finished) {
    if (outcome?.gameOver) {
      return (
        <View style={styles.centered}>
          <GameOverScreen onRestart={() => goToMap()} />
        </View>
      );
    }
    const passed = outcome?.passed ?? false;
    const stars = passed ? starsFor(correctCount, questions.length) : 0;
    const hasNext = passed && level.id < levels.length;
    return (
      <View style={styles.centered}>
        <ResultScreen
          passed={passed}
          stars={stars}
          correctCount={correctCount}
          total={questions.length}
          points={passed ? TIER_POINTS[level.tier] : 0}
          hasNext={hasNext}
          livesLeft={outcome?.livesLeft ?? lives}
          bonusLifeAwarded={outcome?.bonusLifeAwarded ?? false}
          onRetry={replay}
          onNext={() =>
            router.replace({
              pathname: '/play/[profileId]/level/[levelId]',
              params: { profileId, levelId: String(level.id + 1) },
            })
          }
          onMap={() =>
            goToMap(passed ? { justCompleted: String(level.id) } : undefined)
          }
        />
      </View>
    );
  }

  const answered = answeredId !== null;

  return (
    <View style={styles.root}>
      {/* Lite map under the quiz — only a few nodes, no scenery (perf). */}
      {transitioning && transitionProgress && (
        <Animated.View
          style={[styles.completionMap, mapRevealStyle]}
          pointerEvents="none"
          accessibilityLabel={`${ui.level} ${level.id + 1}`}
        >
          <Text style={styles.completionLabel}>
            {ui.level} {level.id + 1}
          </Text>
          <View style={styles.completionMapTrack}>
            <GameMap
              lite
              focusLevel={level.id}
              focusRadius={2}
              levels={levels}
              progress={transitionProgress}
              pawnLevel={transitionPawnLevel}
              pawnColor={profile.color}
              pawnCharacterId={profile.characterId}
              levelLabel={ui.level}
              lockedLabel={ui.locked}
              completedLabel={ui.completedLabel}
              interactive={false}
              onSelect={() => undefined}
              onPawnMoveComplete={finishCompletionTransition}
            />
          </View>
        </Animated.View>
      )}

      {/* Quiz shell: lifts off-screen like a storybook page while the pawn hops. */}
      <Animated.View
        style={[styles.quizShell, quizShellStyle]}
        pointerEvents={transitioning ? 'none' : 'auto'}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={!transitioning}
        >
          {showAbandonBanner && (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>{ui.lifeLostAbandon}</Text>
            </View>
          )}
          <View style={styles.header}>
            <PressableScale onPress={quitToMap} style={styles.backBtn} hitSlop={8}>
              <ChevronLeft size={22} color={colors.grape} />
            </PressableScale>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {ui.level} {level.id} · {ui.question} {index + 1} {ui.of} {questions.length}
            </Text>
            <View style={styles.headerRight}>
              <LivesDisplay lives={lives} size={18} />
              <Timer remaining={remaining} fraction={fraction} />
            </View>
          </View>

          <View style={styles.pips}>
            {questions.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.pip,
                  {
                    backgroundColor:
                      i < results.length
                        ? results[i]
                          ? colors.lagoon
                          : colors.berry
                        : i === index
                          ? colors.grape
                          : colors.creamDeep,
                  },
                ]}
              />
            ))}
          </View>

          <QuestionCard question={question} answeredOptionId={answeredId} onAnswer={handleAnswer} />

          <View style={styles.footer}>
            {answered && (
              <>
                <Text
                  style={[
                    styles.feedback,
                    {
                      color:
                        answeredId === question.correctOptionId ? colors.lagoon : colors.berry,
                    },
                  ]}
                >
                  {answeredId === TIMED_OUT
                    ? ui.timeUp
                    : answeredId === question.correctOptionId
                      ? ui.correct
                      : ui.notQuite}
                </Text>
                <Button variant="primary" onPress={goNext}>
                  {isLast ? ui.finishLevel : ui.nextQuestion}
                </Button>
              </>
            )}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: colors.cream,
  },
  quizShell: {
    flex: 1,
    zIndex: 10,
    backgroundColor: colors.cream,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  completionMap: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.cream,
    zIndex: 0,
    paddingTop: 8,
    justifyContent: 'center',
  },
  completionLabel: {
    textAlign: 'center',
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.grape,
    marginBottom: 12,
    zIndex: 2,
  },
  completionMapTrack: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: {
    marginHorizontal: -16,
    backgroundColor: colors.berry,
    paddingVertical: 10,
    marginBottom: 4,
  },
  bannerText: {
    textAlign: 'center',
    fontFamily: fonts.display,
    fontSize: 14,
    color: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.displaySemi,
    fontSize: 14,
    color: 'rgba(43,33,64,0.7)',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pips: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 16,
  },
  pip: {
    height: 8,
    flex: 1,
    borderRadius: 4,
  },
  footer: {
    marginTop: 20,
    minHeight: 80,
    alignItems: 'center',
    gap: 12,
  },
  feedback: {
    fontFamily: fonts.display,
    fontSize: 22,
  },
});
