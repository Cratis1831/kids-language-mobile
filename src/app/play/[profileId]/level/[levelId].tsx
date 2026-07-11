import { View, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LevelGame } from '@/components/Quiz/LevelGame';
import { colors } from '@/theme/tokens';

export default function LevelRoute() {
  const { profileId = '', levelId = '1' } = useLocalSearchParams<{
    profileId: string;
    levelId: string;
  }>();
  const insets = useSafeAreaInsets();
  const levelNumber = Number(levelId);

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <LevelGame key={levelId} profileId={profileId} levelId={levelNumber} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
  },
});
