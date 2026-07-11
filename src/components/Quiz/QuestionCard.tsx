import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Lightbulb } from 'lucide-react-native';
import type { Question } from '@/types';
import { contentLocale, hintLocale, t } from '@/i18n/config';
import { useLocale } from '@/i18n/LocaleContext';
import { colors, fonts, radii, shadows } from '@/theme/tokens';
import { SpeakerButton } from './SpeakerButton';
import { AnswerOption } from './AnswerOption';

interface QuestionCardProps {
  question: Question;
  answeredOptionId: string | null;
  onAnswer: (optionId: string) => void;
}

export function QuestionCard({ question, answeredOptionId, onAnswer }: QuestionCardProps) {
  const [showHint, setShowHint] = useState(false);
  const { ui } = useLocale();
  const promptText = t(question.prompt, contentLocale);
  const hintText = t(question.prompt, hintLocale);
  const answered = answeredOptionId !== null;

  return (
    <View style={[styles.card, shadows.pop]}>
      <View style={styles.promptRow}>
        <SpeakerButton text={promptText} />
        <Text style={styles.prompt}>{promptText}</Text>
      </View>

      <View style={{ marginBottom: 16 }}>
        <Pressable
          onPress={() => setShowHint((s) => !s)}
          style={styles.hintBtn}
          accessibilityRole="button"
          accessibilityState={{ expanded: showHint }}
        >
          <Lightbulb size={20} color={colors.ink} />
          <Text style={styles.hintBtnLabel}>{showHint ? ui.hideHint : ui.showHint}</Text>
        </Pressable>
        {showHint && (
          <View style={styles.hintBox}>
            <Text style={styles.hintTag}>{ui.hintLabel}</Text>
            <Text style={styles.hintText}>{hintText}</Text>
          </View>
        )}
      </View>

      <View style={{ gap: 12 }}>
        {question.options.map((option) => (
          <AnswerOption
            key={option.id}
            option={option}
            answered={answered}
            isCorrect={option.id === question.correctOptionId}
            isSelected={option.id === answeredOptionId}
            onSelect={() => onAnswer(option.id)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.blob,
    backgroundColor: colors.white,
    padding: 20,
  },
  promptRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  prompt: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 30,
    color: colors.ink,
  },
  hintBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,201,60,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  hintBtnLabel: {
    fontFamily: fonts.displaySemi,
    color: colors.ink,
  },
  hintBox: {
    marginTop: 12,
    borderRadius: radii.button,
    backgroundColor: 'rgba(255,201,60,0.15)',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  hintTag: {
    fontFamily: fonts.display,
    fontSize: 12,
    color: 'rgba(43,33,64,0.5)',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  hintText: {
    fontFamily: fonts.bodyRegular,
    fontSize: 17,
    color: 'rgba(43,33,64,0.8)',
  },
});
