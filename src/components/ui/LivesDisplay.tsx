import { View } from 'react-native';
import { Heart } from 'lucide-react-native';
import { LIVES_MAX } from '@/config/gameRules';
import { colors } from '@/theme/tokens';

interface LivesDisplayProps {
  lives: number;
  size?: number;
}

export function LivesDisplay({ lives, size = 20 }: LivesDisplayProps) {
  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
      accessibilityRole="image"
      accessibilityLabel={`${lives} / ${LIVES_MAX}`}
    >
      {Array.from({ length: LIVES_MAX }).map((_, i) => {
        const fill = lives >= i + 1 ? 'full' : lives >= i + 0.5 ? 'half' : 'empty';
        return (
          <View key={i} style={{ width: size, height: size, position: 'relative' }}>
            <Heart
              size={size}
              color={fill === 'empty' ? colors.mist : colors.berry}
              fill="transparent"
            />
            {fill !== 'empty' && (
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: fill === 'half' ? size / 2 : size,
                  height: size,
                  overflow: 'hidden',
                }}
              >
                <Heart size={size} color={colors.berry} fill={colors.berry} />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}
