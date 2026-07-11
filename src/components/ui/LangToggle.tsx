import { Pressable, Text, View, StyleSheet } from 'react-native';
import { Languages } from 'lucide-react-native';
import { useLocale } from '@/i18n/LocaleContext';
import { colors, fonts, shadows } from '@/theme/tokens';

export function LangToggle({ compact = false }: { compact?: boolean }) {
  const { uiLocale, setUiLocale, ui } = useLocale();
  const on = uiLocale === 'en';

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel={ui.englishMenus}
      onPress={() => setUiLocale(on ? 'fr' : 'en')}
      style={[styles.base, compact ? styles.compact : styles.full, shadows.nub]}
    >
      {compact ? (
        <>
          <Languages size={19} color={colors.grape} />
          <Text style={styles.compactLabel}>{on ? 'EN' : 'FR'}</Text>
        </>
      ) : (
        <>
          <Text style={styles.fullLabel}>{ui.englishMenus}</Text>
          <View style={[styles.track, { backgroundColor: on ? colors.lagoon : `${colors.mist}99` }]}>
            <View style={[styles.thumb, { left: on ? 24 : 4 }]} />
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  compact: {
    height: 44,
    minWidth: 64,
    borderRadius: 999,
    paddingHorizontal: 10,
    gap: 6,
    justifyContent: 'center',
  },
  full: {
    borderRadius: 999,
    paddingVertical: 6,
    paddingLeft: 16,
    paddingRight: 6,
    gap: 8,
  },
  compactLabel: {
    fontFamily: fonts.display,
    fontSize: 14,
    color: colors.grape,
  },
  fullLabel: {
    fontFamily: fonts.displaySemi,
    fontSize: 14,
    color: colors.ink,
  },
  track: {
    width: 48,
    height: 28,
    borderRadius: 999,
    position: 'relative',
  },
  thumb: {
    position: 'absolute',
    top: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.white,
  },
});
