import { View, Text, StyleSheet } from 'react-native';
import { HeartCrack } from 'lucide-react-native';
import { useLocale } from '@/i18n/LocaleContext';
import { Button } from '@/components/ui/Button';
import { colors, fonts, radii, shadows } from '@/theme/tokens';

interface GameOverScreenProps {
  onRestart: () => void;
}

export function GameOverScreen({ onRestart }: GameOverScreenProps) {
  const { ui } = useLocale();
  return (
    <View style={[styles.card, shadows.pop]}>
      <View style={styles.iconCircle}>
        <HeartCrack size={52} color={colors.berry} strokeWidth={2.2} />
      </View>
      <Text style={styles.title}>{ui.gameOver}</Text>
      <Text style={styles.message}>{ui.gameOverMessage}</Text>
      <View style={{ marginTop: 28, width: '100%' }}>
        <Button variant="primary" onPress={onRestart}>
          {ui.restartAdventure}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.blob,
    backgroundColor: colors.white,
    padding: 28,
    alignItems: 'center',
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255,93,143,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.berry,
    textAlign: 'center',
  },
  message: {
    marginTop: 14,
    fontFamily: fonts.displayMedium,
    fontSize: 17,
    color: 'rgba(43,33,64,0.8)',
    textAlign: 'center',
  },
});
