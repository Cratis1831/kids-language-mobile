import { Pressable, View, StyleSheet } from 'react-native';
import { Music, Volume2, VolumeX } from 'lucide-react-native';
import { useAudioSettings } from '@/audio/SettingsContext';
import { useLocale } from '@/i18n/LocaleContext';
import { colors, shadows } from '@/theme/tokens';

export function SoundToggles() {
  const { musicOn, soundOn, toggleMusic, toggleSound } = useAudioSettings();
  const { ui } = useLocale();

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: musicOn }}
        accessibilityLabel={ui.music}
        onPress={toggleMusic}
        style={[styles.btn, shadows.nub, musicOn ? styles.on : styles.off]}
      >
        <Music size={20} color={musicOn ? colors.white : colors.mist} />
      </Pressable>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: soundOn }}
        accessibilityLabel={ui.sounds}
        onPress={toggleSound}
        style={[styles.btn, shadows.nub, soundOn ? styles.on : styles.off]}
      >
        {soundOn ? (
          <Volume2 size={20} color={colors.white} />
        ) : (
          <VolumeX size={20} color={colors.mist} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btn: {
    height: 44,
    width: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  on: { backgroundColor: colors.lagoon },
  off: { backgroundColor: colors.white },
});
