import { View, type ViewStyle } from 'react-native';
import { Star } from 'lucide-react-native';
import { colors } from '@/theme/tokens';

interface StarsProps {
  count: number;
  total?: number;
  size?: number;
  style?: ViewStyle;
}

export function Stars({ count, total = 3, size = 28, style }: StarsProps) {
  return (
    <View
      style={[{ flexDirection: 'row', alignItems: 'center', gap: 4 }, style]}
      accessibilityLabel={`${count} / ${total}`}
    >
      {Array.from({ length: total }).map((_, i) => {
        const earned = i < count;
        return (
          <Star
            key={i}
            size={size}
            strokeWidth={2}
            color={earned ? colors.sunshine : colors.mist}
            fill={earned ? colors.sunshine : 'transparent'}
          />
        );
      })}
    </View>
  );
}
