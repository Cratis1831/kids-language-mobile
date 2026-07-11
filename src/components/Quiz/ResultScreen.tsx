import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { HeartCrack } from 'lucide-react-native';
import { useLocale } from '@/i18n/LocaleContext';
import { sfx } from '@/audio/audio';
import { PASS_THRESHOLD } from '@/config/gameRules';
import { Button } from '@/components/ui/Button';
import { Stars } from '@/components/ui/Stars';
import { LivesDisplay } from '@/components/ui/LivesDisplay';
import { colors, fonts, radii, shadows } from '@/theme/tokens';
import { ConfettiBurst } from './ConfettiBurst';

interface ResultScreenProps {
  passed: boolean;
  stars: number;
  correctCount: number;
  total: number;
  points: number;
  hasNext: boolean;
  livesLeft: number;
  bonusLifeAwarded: boolean;
  onRetry: () => void;
  onNext: () => void;
  onMap: () => void;
}

export function ResultScreen({
  passed,
  stars,
  correctCount,
  total,
  points,
  hasNext,
  livesLeft,
  bonusLifeAwarded,
  onRetry,
  onNext,
  onMap,
}: ResultScreenProps) {
  const { ui } = useLocale();
  const perfect = passed && total > 0 && correctCount === total;

  useEffect(() => {
    if (!passed) sfx.wrong();
    else if (perfect) sfx.perfect();
    else sfx.levelDone();
  }, [passed, perfect]);

  if (!passed) {
    return (
      <View style={[styles.card, shadows.pop]}>
        <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,93,143,0.15)' }]}>
          <HeartCrack size={44} color={colors.berry} strokeWidth={2.2} />
        </View>
        <Text style={[styles.title, { color: colors.berry }]}>{ui.levelFailed}</Text>
        <Text style={styles.scoreLine}>
          {ui.youScored}{' '}
          <Text style={{ fontFamily: fonts.display, color: colors.berry }}>
            {correctCount} {ui.outOf} {total}
          </Text>
        </Text>
        <Text style={styles.sub}>
          {ui.passRequirement.replace('{count}', String(PASS_THRESHOLD))}
        </Text>
        <View style={{ marginTop: 16, alignItems: 'center', gap: 8 }}>
          <Text style={{ fontFamily: fonts.displaySemi, color: colors.berry }}>{ui.lifeLost}</Text>
          <LivesDisplay lives={livesLeft} size={26} />
        </View>
        <View style={styles.actions}>
          <Button variant="primary" onPress={onRetry}>
            {ui.tryAgain}
          </Button>
          <Button variant="soft" onPress={onMap}>
            {ui.backToMap}
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, shadows.pop]}>
      {perfect && <ConfettiBurst />}
      {perfect && (
        <View style={styles.perfectBadge}>
          <Text style={styles.perfectText}>{ui.perfect}</Text>
        </View>
      )}
      <Text style={[styles.title, { color: colors.grape }]}>{ui.levelComplete}</Text>
      <View style={{ marginVertical: 20, alignItems: 'center' }}>
        <Stars count={stars} size={52} />
      </View>
      <Text style={styles.scoreLine}>
        {ui.youScored}{' '}
        <Text style={{ fontFamily: fonts.display, color: colors.lagoon }}>
          {correctCount} {ui.outOf} {total}
        </Text>
      </Text>
      <Text style={styles.points}>
        +{points} {ui.points}
      </Text>
      {bonusLifeAwarded && (
        <View style={{ marginTop: 16, alignItems: 'center', gap: 8 }}>
          <Text style={{ fontFamily: fonts.displaySemi, color: colors.berry }}>{ui.bonusLife}</Text>
          <LivesDisplay lives={livesLeft} size={26} />
        </View>
      )}
      <View style={styles.actions}>
        {hasNext && (
          <Button variant="primary" onPress={onNext}>
            {ui.nextLevel}
          </Button>
        )}
        <Button variant="soft" onPress={onMap}>
          {ui.backToMap}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.blob,
    backgroundColor: colors.white,
    padding: 28,
    alignItems: 'center',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    textAlign: 'center',
  },
  scoreLine: {
    marginTop: 14,
    fontFamily: fonts.displayMedium,
    fontSize: 20,
    color: colors.ink,
    textAlign: 'center',
  },
  sub: {
    marginTop: 8,
    fontFamily: fonts.displayRegular,
    fontSize: 16,
    color: 'rgba(43,33,64,0.7)',
    textAlign: 'center',
  },
  points: {
    marginTop: 8,
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.sunshine,
  },
  actions: {
    marginTop: 28,
    width: '100%',
    gap: 12,
  },
  perfectBadge: {
    position: 'absolute',
    top: -18,
    backgroundColor: colors.berry,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: colors.white,
    paddingHorizontal: 18,
    paddingVertical: 4,
    transform: [{ rotate: '-6deg' }],
    zIndex: 10,
  },
  perfectText: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.white,
  },
});
