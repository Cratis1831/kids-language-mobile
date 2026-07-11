import { useMemo } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';

const COLORS = ['#6c4ab6', '#ff5d8f', '#2ec4b6', '#ffc93c', '#4f97ff'];

function Piece({
  dx,
  dy,
  rot,
  delay,
  duration,
  color,
  size,
  shape,
}: {
  dx: number;
  dy: number;
  rot: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
  shape: number;
}) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(
      delay * 1000,
      withTiming(1, { duration: duration * 1000, easing: Easing.bezier(0.16, 0.6, 0.4, 1) }),
    );
  }, [progress, delay, duration]);

  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: dx * progress.value },
      { translateY: dy * progress.value },
      { rotate: `${rot * progress.value}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: '50%',
          top: '38%',
          width: size,
          height: shape === 1 ? size : size * 0.62,
          backgroundColor: color,
          borderRadius: shape === 1 ? size / 2 : 2,
        },
        style,
      ]}
    />
  );
}

export function ConfettiBurst({ count = 50 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = Math.random() * Math.PI * 2;
        const distance = 130 + Math.random() * 280;
        return {
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance * 0.85 + 190,
          rot: Math.random() * 900 - 450,
          delay: Math.random() * 0.2,
          duration: 1.1 + Math.random() * 1.0,
          color: COLORS[i % COLORS.length],
          shape: i % 3,
          size: 9 + Math.random() * 9,
        };
      }),
    [count],
  );

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { width, height, zIndex: 50 }]}
    >
      {pieces.map((p, i) => (
        <Piece key={i} {...p} />
      ))}
    </View>
  );
}
