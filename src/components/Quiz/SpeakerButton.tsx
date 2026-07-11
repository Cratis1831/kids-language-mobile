import type { Locale } from '@/types';
import { Volume2 } from 'lucide-react-native';
import { useSpeech } from '@/hooks/useSpeech';
import { useLocale } from '@/i18n/LocaleContext';
import { colors } from '@/theme/tokens';
import { PressableScale } from '@/components/ui/PressableScale';
import { StyleSheet } from 'react-native';

interface SpeakerButtonProps {
  text: string;
  locale?: Locale;
  size?: number;
}

export function SpeakerButton({ text, locale, size = 22 }: SpeakerButtonProps) {
  const { supported, speak } = useSpeech();
  const { ui } = useLocale();
  if (!supported) return null;
  return (
    <PressableScale
      accessibilityLabel={`${ui.listen}: ${text}`}
      haptic
      scaleTo={0.9}
      hitSlop={8}
      onPress={() => speak(text, locale)}
      style={styles.btn}
    >
      <Volume2 size={size} color={colors.lagoon} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 44,
    width: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(46,196,182,0.15)',
  },
});
