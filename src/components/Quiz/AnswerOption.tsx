import { Text, View, StyleSheet, Pressable } from 'react-native';
import { Check, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import type { AnswerOption as AnswerOptionType } from '@/types';
import { contentLocale, t } from '@/i18n/config';
import { colors, fonts, radii } from '@/theme/tokens';
import { SpeakerButton } from './SpeakerButton';

interface AnswerOptionProps {
  option: AnswerOptionType;
  answered: boolean;
  isCorrect: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

export function AnswerOption({
  option,
  answered,
  isCorrect,
  isSelected,
  onSelect,
}: AnswerOptionProps) {
  const label = t(option.label, contentLocale);

  let bg: string = colors.cream;
  let border: string = colors.creamDeep;
  let textColor: string = colors.ink;
  if (answered && isCorrect) {
    bg = '#d8f7f3';
    border = colors.lagoon;
  } else if (answered && isSelected && !isCorrect) {
    bg = '#ffe0ea';
    border = colors.berry;
  } else if (answered) {
    textColor = 'rgba(43,33,64,0.45)';
  }

  return (
    <View style={[styles.row, { backgroundColor: bg, borderColor: border }]}>
      <SpeakerButton text={label} size={20} />
      <Pressable
        disabled={answered}
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => {
          if (answered) return;
          void Haptics.selectionAsync();
          onSelect();
        }}
        style={({ pressed }) => [
          styles.answerHit,
          pressed && !answered && styles.pressed,
        ]}
      >
        <Text style={[styles.label, { color: textColor }]} numberOfLines={3}>
          {label}
        </Text>
        {answered && isCorrect && <Check size={24} color={colors.lagoon} />}
        {answered && isSelected && !isCorrect && <X size={24} color={colors.berry} />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radii.button,
    borderWidth: 2,
    minHeight: 56,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  answerHit: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 44,
    paddingVertical: 8,
    paddingRight: 6,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  label: {
    flex: 1,
    flexShrink: 1,
    fontFamily: fonts.displaySemi,
    fontSize: 18,
    lineHeight: 24,
    // Explicit solid ink — never rely on theme defaults.
    color: colors.ink,
  },
});
