import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
import { colors, fonts } from '@/theme/tokens';

interface TimerProps {
  remaining: number;
  fraction: number;
}

const SIZE = 60;
const STROKE = 7;
const R = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * R;

export function Timer({ remaining, fraction }: TimerProps) {
  const clamped = Math.min(1, Math.max(0, fraction));
  const low = remaining <= 5;
  const color = low ? colors.berry : colors.lagoon;
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (low && remaining > 0) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.12, { duration: 280 }),
          withTiming(1, { duration: 280 }),
        ),
        -1,
        false,
      );
    } else {
      cancelAnimation(pulse);
      pulse.value = withTiming(1, { duration: 150 });
    }
  }, [low, remaining, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <Animated.View
      style={[{ width: SIZE, height: SIZE }, pulseStyle]}
      accessibilityLabel={`${remaining}s`}
    >
      <Svg width={SIZE} height={SIZE} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke={colors.creamDeep}
          strokeWidth={STROKE}
        />
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${CIRC}`}
          strokeDashoffset={CIRC * clamped}
        />
      </Svg>
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.center}>
          <Text style={[styles.num, low && { color: colors.berry }]}>{remaining}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  num: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.ink,
  },
});
