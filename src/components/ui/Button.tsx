import { Text, StyleSheet, type ViewStyle } from 'react-native';
import { sfx } from '@/audio/audio';
import { colors, fonts, radii, shadows } from '@/theme/tokens';
import { PressableScale } from './PressableScale';

type Variant = 'primary' | 'accent' | 'soft' | 'sun';

interface ButtonProps {
  variant?: Variant;
  children: string;
  style?: ViewStyle;
  onPress?: () => void;
  disabled?: boolean;
}

const variantStyles: Record<Variant, { bg: string; text: string; shadow: string }> = {
  primary: { bg: colors.grape, text: colors.cream, shadow: colors.grapeDeep },
  accent: { bg: colors.berry, text: colors.cream, shadow: '#d93a6d' },
  sun: { bg: colors.sunshine, text: colors.ink, shadow: '#e0a500' },
  soft: { bg: colors.white, text: colors.ink, shadow: 'rgba(43,33,64,0.15)' },
};

export function Button({
  variant = 'primary',
  children,
  onPress,
  style,
  disabled,
}: ButtonProps) {
  const v = variantStyles[variant];
  return (
    <PressableScale
      disabled={disabled}
      haptic
      onPress={() => {
        sfx.click();
        onPress?.();
      }}
      style={[
        styles.base,
        {
          backgroundColor: v.bg,
          shadowColor: v.shadow,
          opacity: disabled ? 0.5 : 1,
          borderWidth: variant === 'soft' ? 2 : 0,
          borderColor: colors.creamDeep,
        },
        style,
      ]}
    >
      <Text style={[styles.label, { color: v.text }]}>{children}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.button,
    paddingHorizontal: 24,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.nub,
  },
  label: {
    fontFamily: fonts.displaySemi,
    fontSize: 18,
  },
});
