import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, type LayoutChangeEvent } from 'react-native';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Heart,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { categories } from '@/data/categories';
import { t } from '@/i18n/config';
import type { UiStrings } from '@/i18n/ui';
import { TIER_POINTS } from '@/config/gameRules';
import type { Locale } from '@/types';
import { colors, fonts, radii, shadows } from '@/theme/tokens';
import { TierFlag } from './TierFlag';

function RulesContent({ ui, locale }: { ui: UiStrings; locale: Locale }) {
  const rules = [
    { Icon: CheckCircle2, text: ui.ruleQuestions, color: colors.lagoon },
    { Icon: Trophy, text: ui.rulePoints, color: colors.sunshine },
    { Icon: Clock3, text: ui.ruleTimers, color: colors.grape },
    { Icon: Heart, text: ui.ruleLives, color: colors.berry },
    { Icon: XCircle, text: ui.rulePenalties, color: colors.berry },
    { Icon: Sparkles, text: ui.ruleBonus, color: colors.sunshine },
    { Icon: Heart, text: ui.ruleGameOver, color: colors.grape },
  ];

  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 12 }}>
        {rules.map(({ Icon, text, color }) => (
          <View key={text} style={styles.ruleRow}>
            <Icon size={19} color={color} />
            <Text style={styles.ruleText}>{text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{ui.tierLegend}</Text>
        {(
          [
            ['easy', ui.tierEasy],
            ['medium', ui.tierMedium],
            ['hard', ui.tierHard],
          ] as const
        ).map(([tier, label]) => (
          <View key={tier} style={styles.tierRow}>
            <TierFlag tier={tier} size={17} />
            <Text style={styles.tierLabel}>{label}</Text>
            <Text style={styles.tierPoints}>
              {TIER_POINTS[tier]} {ui.points}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{ui.categoryLegend}</Text>
        <View style={styles.catWrap}>
          {Object.values(categories).map((category) => (
            <View key={category.id} style={styles.catItem}>
              <View style={[styles.catDot, { backgroundColor: category.color }]} />
              <Text style={styles.catLabel}>{t(category.name, locale)}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

interface GameRulesPanelProps {
  ui: UiStrings;
  locale: Locale;
}

/** Soft overshoot bounce on open only. */
const OPEN_SPRING = {
  damping: 11,
  stiffness: 150,
  mass: 0.8,
  overshootClamping: false,
};

/** Smooth ease-out close — no bounce. */
const CLOSE_TIMING = {
  duration: 280,
  easing: Easing.out(Easing.cubic),
};

export function GameRulesPanel({ ui, locale }: GameRulesPanelProps) {
  const [open, setOpen] = useState(false);
  const measuredHeight = useSharedValue(0);
  const progress = useSharedValue(0); // 0 closed → 1 open (spring may overshoot)

  const onContentLayout = (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    if (h > 0) {
      measuredHeight.value = h;
    }
  };

  const toggle = () => {
    const next = !open;
    setOpen(next);
    progress.value = next
      ? withSpring(1, OPEN_SPRING)
      : withTiming(0, CLOSE_TIMING);
  };

  const bodyStyle = useAnimatedStyle(() => {
    const h = measuredHeight.value;
    return {
      height: h > 0 ? Math.max(0, progress.value * h) : 0,
      opacity: interpolate(progress.value, [0, 0.25, 1], [0, 0.7, 1]),
      overflow: 'hidden' as const,
    };
  });

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${interpolate(progress.value, [0, 1], [0, 180])}deg`,
      },
    ],
  }));

  const dividerStyle = useAnimatedStyle(() => ({
    borderTopWidth: progress.value > 0.04 ? 2 : 0,
    borderTopColor: colors.creamDeep,
  }));

  return (
    <View style={[styles.panel, shadows.nub]}>
      <Pressable
        onPress={toggle}
        style={styles.summary}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={ui.gameRules}
      >
        <BookOpen size={21} color={colors.grape} />
        <Text style={styles.summaryTitle}>{ui.gameRules}</Text>
        <Animated.View style={chevronStyle}>
          <ChevronDown size={20} color={colors.grape} />
        </Animated.View>
      </Pressable>

      <Animated.View style={[bodyStyle, dividerStyle]}>
        {/*
          Absolute fill of natural height so onLayout always reports full size,
          even while the parent clips to height 0 when closed.
        */}
        <View style={styles.bodyInner} onLayout={onContentLayout}>
          <RulesContent ui={ui} locale={locale} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: radii.button,
    borderWidth: 2,
    borderColor: colors.creamDeep,
    backgroundColor: colors.white,
    marginBottom: 16,
    overflow: 'hidden',
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  summaryTitle: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.grape,
  },
  bodyInner: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  ruleRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  ruleText: {
    flex: 1,
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(43,33,64,0.75)',
  },
  section: {
    borderTopWidth: 2,
    borderTopColor: colors.creamDeep,
    paddingTop: 14,
    gap: 8,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 13,
    color: 'rgba(43,33,64,0.6)',
    marginBottom: 4,
  },
  tierRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tierLabel: {
    flex: 1,
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    color: 'rgba(43,33,64,0.7)',
  },
  tierPoints: {
    fontFamily: fonts.display,
    color: colors.grape,
  },
  catWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  catDot: { width: 12, height: 12, borderRadius: 6 },
  catLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    color: 'rgba(43,33,64,0.7)',
  },
});
