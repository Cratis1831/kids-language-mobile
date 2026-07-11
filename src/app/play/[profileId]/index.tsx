import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, RotateCcw, Trophy } from 'lucide-react-native';
import { getProfile } from '@/state/profiles';
import { loadProgress, resetProfileProgress } from '@/state/progress';
import { reconcileAttempt } from '@/state/attempt';
import { buildLevels } from '@/data/levels';
import { nodeYForLevel } from '@/components/GameMap/mapLayout';
import { useLocale } from '@/i18n/LocaleContext';
import { sfx } from '@/audio/audio';
import { LangToggle } from '@/components/ui/LangToggle';
import { SoundToggles } from '@/components/ui/SoundToggles';
import { LivesDisplay } from '@/components/ui/LivesDisplay';
import { PressableScale } from '@/components/ui/PressableScale';
import { GameMap } from '@/components/GameMap/GameMap';
import { GameRulesPanel } from '@/components/GameMap/GameRulesPanel';
import { colors, fonts, shadows } from '@/theme/tokens';

type Notice = 'gameOver' | 'lifeLost' | 'progressReset';

export default function GameMapScreen() {
  const { profileId = '', notice: noticeParam, justCompleted: justCompletedParam } =
    useLocalSearchParams<{
      profileId: string;
      notice?: string;
      justCompleted?: string;
    }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const { ui, uiLocale } = useLocale();
  const profile = getProfile(profileId);
  const scrollRef = useRef<ScrollView>(null);
  const rulesHeightRef = useRef(56);
  const windowHeightRef = useRef(windowHeight);
  windowHeightRef.current = windowHeight;
  const [toast, setToast] = useState<string | null>(null);

  const levels = useMemo(() => (profile ? buildLevels() : []), [profile]);

  const [reconcile] = useState(() => reconcileAttempt(profileId));
  const [progress, setProgress] = useState(() => loadProgress(profileId));
  const [resetArmed, setResetArmed] = useState(false);

  const justCompleted = justCompletedParam ? Number(justCompletedParam) : undefined;

  const [notice, setNotice] = useState<Notice | null>(() => {
    if (reconcile.gameOver || noticeParam === 'gameOver') return 'gameOver';
    if (reconcile.penalized || noticeParam === 'lifeLost') return 'lifeLost';
    return null;
  });

  const [pawnLevel, setPawnLevel] = useState(
    justCompleted && justCompleted < progress.unlockedLevel
      ? justCompleted
      : progress.unlockedLevel,
  );

  /** Center a level in the viewport. Uses refs so expand/collapse never recreates this. */
  const scrollToLevel = useCallback((levelId: number, animated = true) => {
    const nodeY = nodeYForLevel(levelId);
    const target = Math.max(
      0,
      rulesHeightRef.current + nodeY - windowHeightRef.current * 0.38,
    );
    scrollRef.current?.scrollTo({ y: target, animated });
  }, []);

  // Only on screen focus — not when rules height changes.
  useFocusEffect(
    useCallback(() => {
      const next = loadProgress(profileId);
      setProgress(next);
      if (!(justCompleted && justCompleted < next.unlockedLevel)) {
        setPawnLevel(next.unlockedLevel);
      }
      const t = setTimeout(() => scrollToLevel(next.unlockedLevel, false), 80);
      return () => clearTimeout(t);
    }, [profileId, justCompleted, scrollToLevel]),
  );

  useEffect(() => {
    if (!resetArmed) return;
    const timer = setTimeout(() => setResetArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [resetArmed]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (justCompleted && justCompleted < progress.unlockedLevel) {
      const id = requestAnimationFrame(() => {
        setPawnLevel(progress.unlockedLevel);
        scrollToLevel(progress.unlockedLevel, true);
      });
      return () => cancelAnimationFrame(id);
    }
  }, [justCompleted, progress.unlockedLevel, scrollToLevel]);

  useEffect(() => {
    if (!profile) {
      router.replace('/');
    }
  }, [profile, router]);

  /** Track height for scroll-to-level math only — never auto-scroll on expand. */
  const onRulesLayout = useCallback((e: LayoutChangeEvent) => {
    rulesHeightRef.current = e.nativeEvent.layout.height;
  }, []);

  if (!profile) return null;

  const handleReset = () => {
    sfx.click();
    if (!resetArmed) {
      setResetArmed(true);
      return;
    }
    const fresh = resetProfileProgress(profileId);
    setProgress(fresh);
    setPawnLevel(1);
    setResetArmed(false);
    setNotice('progressReset');
    scrollToLevel(1, true);
  };

  const noticeText =
    notice === 'gameOver'
      ? ui.gameOverMessage
      : notice === 'lifeLost'
        ? ui.lifeLostAbandon
        : notice === 'progressReset'
          ? ui.progressReset
          : '';

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.toolbar}>
        <PressableScale onPress={() => router.replace('/')} hitSlop={8} style={styles.back}>
          <ChevronLeft size={22} color={colors.grape} />
        </PressableScale>
        <View style={styles.identity}>
          <View style={[styles.dot, { backgroundColor: profile.color }]} />
          <Text style={styles.name} numberOfLines={1}>
            {profile.name}
          </Text>
        </View>
        <LivesDisplay lives={progress.lives} size={18} />
      </View>

      <View style={styles.controls}>
        <PressableScale
          onPress={() => router.push('/leaderboard')}
          style={[styles.iconBtn, { backgroundColor: colors.sunshine }, shadows.nub]}
          accessibilityLabel={ui.leaderboard}
        >
          <Trophy size={20} color={colors.ink} />
        </PressableScale>
        <LangToggle compact />
        <SoundToggles />
        <PressableScale
          onPress={handleReset}
          accessibilityLabel={resetArmed ? ui.tapToConfirm : ui.resetProgress}
          style={[
            styles.iconBtn,
            shadows.nub,
            resetArmed
              ? { backgroundColor: colors.berry }
              : { backgroundColor: colors.white },
          ]}
        >
          <RotateCcw size={19} color={resetArmed ? colors.white : 'rgba(43,33,64,0.55)'} />
        </PressableScale>
      </View>

      {notice ? (
        <View
          style={[
            styles.notice,
            notice === 'progressReset'
              ? { backgroundColor: 'rgba(46,196,182,0.15)' }
              : { backgroundColor: 'rgba(255,93,143,0.15)' },
          ]}
        >
          <Text
            style={[
              styles.noticeText,
              { color: notice === 'progressReset' ? colors.lagoon : colors.berry },
            ]}
          >
            {noticeText}
          </Text>
        </View>
      ) : null}

      {toast ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      ) : null}

      <ScrollView
        ref={scrollRef}
        style={styles.mapScroll}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 40,
        }}
      >
        <View onLayout={onRulesLayout}>
          <GameRulesPanel ui={ui} locale={uiLocale} />
        </View>
        <GameMap
          levels={levels}
          progress={progress}
          pawnLevel={pawnLevel}
          pawnColor={profile.color}
          pawnCharacterId={profile.characterId}
          levelLabel={ui.level}
          lockedLabel={ui.locked}
          completedLabel={ui.completedLabel}
          onSelect={(levelId) => router.push(`/play/${profileId}/level/${levelId}`)}
          onLockedSelect={(levelId) => {
            sfx.click();
            if (levelId > progress.unlockedLevel) {
              setToast(
                ui.lockedLevelHint.replace('{level}', String(progress.unlockedLevel)),
              );
            }
          }}
        />
        {levels.length === 0 && (
          <Text style={styles.empty}>Aucune question disponible.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  back: { padding: 4 },
  identity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minWidth: 0,
  },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.white,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.ink,
    maxWidth: 160,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: colors.creamDeep,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notice: {
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  noticeText: {
    fontFamily: fonts.displaySemi,
    textAlign: 'center',
  },
  toast: {
    position: 'absolute',
    top: 120,
    left: 24,
    right: 24,
    zIndex: 50,
    backgroundColor: colors.ink,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    ...shadows.pop,
  },
  toastText: {
    fontFamily: fonts.displaySemi,
    color: colors.white,
    textAlign: 'center',
    fontSize: 15,
  },
  mapScroll: { flex: 1, marginTop: 8 },
  empty: {
    marginTop: 20,
    textAlign: 'center',
    color: colors.berry,
    fontFamily: fonts.displayMedium,
  },
});
