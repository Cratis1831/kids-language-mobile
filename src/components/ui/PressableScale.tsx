import { type ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PressableScaleProps {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  haptic?: boolean;
  scaleTo?: number;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'switch' | 'none';
  accessibilityState?: { checked?: boolean; disabled?: boolean };
  hitSlop?: number;
}

/** Tactile press: scales down slightly and optional light haptic. */
export function PressableScale({
  children,
  onPress,
  disabled,
  style,
  haptic = true,
  scaleTo = 0.94,
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
  hitSlop,
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ ...accessibilityState, disabled }}
      hitSlop={hitSlop}
      // Layout styles must live on the pressable itself (not an inner view),
      // otherwise flex:1 collapses and children become untappable / invisible.
      style={[style, animatedStyle]}
      onPressIn={() => {
        if (!disabled) scale.value = withSpring(scaleTo, { damping: 15, stiffness: 400 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 300 });
      }}
      onPress={() => {
        if (disabled) return;
        if (haptic) void Haptics.selectionAsync();
        onPress?.();
      }}
    >
      {children}
    </AnimatedPressable>
  );
}
