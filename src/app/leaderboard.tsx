import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, RotateCcw, Star, Trophy } from 'lucide-react-native';
import { useLocale } from '@/i18n/LocaleContext';
import { loadProfiles } from '@/state/profiles';
import { loadProgress, resetAllScores, totalPoints, totalStars } from '@/state/progress';
import { sfx } from '@/audio/audio';
import { StarPawn } from '@/components/ui/StarPawn';
import { earnedRewardItems, type RewardItemId } from '@/data/rewards';
import { colors, fonts, radii, shadows } from '@/theme/tokens';

const MEDAL_COLORS = ['#ffc93c', '#c3c9dd', '#d29a6b'];

interface Entry {
  profile: ReturnType<typeof loadProfiles>[number];
  points: number;
  stars: number;
  levelsDone: number;
  rewardItems: RewardItemId[];
}

function computeEntries(): Entry[] {
  return loadProfiles()
    .map((profile) => {
      const progress = loadProgress(profile.id);
      return {
        profile,
        points: totalPoints(progress),
        stars: totalStars(progress),
        levelsDone: Object.keys(progress.stars).length,
        rewardItems: earnedRewardItems(progress),
      };
    })
    .sort((a, b) => b.points - a.points);
}

export default function LeaderboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { ui } = useLocale();
  const [entries, setEntries] = useState<Entry[]>(computeEntries);
  const [resetArmed, setResetArmed] = useState(false);
  const [justReset, setJustReset] = useState(false);

  useEffect(() => {
    if (!resetArmed) return;
    const timer = setTimeout(() => setResetArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [resetArmed]);

  const handleReset = () => {
    sfx.click();
    if (!resetArmed) {
      setResetArmed(true);
      return;
    }
    resetAllScores(loadProfiles().map((p) => p.id));
    setEntries(computeEntries());
    setResetArmed(false);
    setJustReset(true);
    setTimeout(() => setJustReset(false), 3000);
  };

  const nobodyPlayed = entries.every((e) => e.points === 0);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={{
        paddingTop: insets.top + 8,
        paddingBottom: insets.bottom + 32,
        paddingHorizontal: 16,
      }}
    >
      <Pressable onPress={() => router.back()} style={styles.back}>
        <ChevronLeft size={22} color={colors.grape} />
        <Text style={styles.backLabel}>{ui.changePlayer}</Text>
      </Pressable>

      <View style={styles.hero}>
        <View style={styles.trophyCircle}>
          <Trophy size={44} color={colors.sunshine} strokeWidth={2.2} />
        </View>
        <Text style={styles.title}>{ui.leaderboard}</Text>
        {(nobodyPlayed || justReset) && (
          <Text style={styles.sub}>{justReset ? ui.scoresReset : ui.playToEarn}</Text>
        )}
      </View>

      <View style={{ gap: 14 }}>
        {entries.map((entry, i) => (
          <View key={entry.profile.id} style={[styles.row, shadows.pop]}>
            <View
              style={[
                styles.medal,
                { backgroundColor: MEDAL_COLORS[i] ?? colors.creamDeep },
              ]}
            >
              <Text style={styles.medalText}>{i + 1}</Text>
            </View>
            <StarPawn
              size={56}
              color={entry.profile.color}
              characterId={entry.profile.characterId}
              label={entry.profile.name}
              items={entry.rewardItems}
            />
            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={1}>
                {entry.profile.name}
              </Text>
              <View style={styles.meta}>
                <View style={styles.metaItem}>
                  <Star size={16} color={colors.sunshine} fill={colors.sunshine} />
                  <Text style={styles.metaText}>{entry.stars}</Text>
                </View>
                <Text style={styles.metaText}>
                  {entry.levelsDone}{' '}
                  {entry.levelsDone === 1 ? ui.levelDone : ui.levelsDone}
                </Text>
              </View>
            </View>
            <View style={styles.scoreCol}>
              <Text style={styles.score}>{entry.points}</Text>
              <Text style={styles.pointsLabel}>{ui.points}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.resetWrap}>
        <Pressable
          onPress={handleReset}
          style={[
            styles.resetBtn,
            resetArmed ? styles.resetArmed : styles.resetIdle,
          ]}
        >
          <RotateCcw size={18} color={resetArmed ? colors.white : 'rgba(43,33,64,0.6)'} />
          <Text
            style={[
              styles.resetLabel,
              { color: resetArmed ? colors.white : 'rgba(43,33,64,0.6)' },
            ]}
          >
            {resetArmed ? ui.tapToConfirm : ui.resetScores}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.cream },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  backLabel: {
    fontFamily: fonts.displaySemi,
    color: colors.grape,
    fontSize: 16,
  },
  hero: { alignItems: 'center', marginBottom: 24, marginTop: 8 },
  trophyCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,201,60,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    color: colors.grape,
  },
  sub: {
    marginTop: 8,
    fontFamily: fonts.displayMedium,
    fontSize: 16,
    color: 'rgba(43,33,64,0.6)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii.blob,
    backgroundColor: colors.white,
    padding: 16,
  },
  medal: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medalText: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.ink,
  },
  info: { flex: 1, minWidth: 0 },
  name: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.ink,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: {
    fontFamily: fonts.bodySemi,
    fontSize: 13,
    color: 'rgba(43,33,64,0.6)',
  },
  scoreCol: { alignItems: 'flex-end' },
  score: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.grape,
  },
  pointsLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 11,
    color: 'rgba(43,33,64,0.5)',
    textTransform: 'uppercase',
  },
  resetWrap: { marginTop: 32, alignItems: 'center' },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  resetIdle: {
    backgroundColor: colors.white,
  },
  resetArmed: {
    backgroundColor: colors.berry,
  },
  resetLabel: {
    fontFamily: fonts.displaySemi,
    fontSize: 15,
  },
});
