import Svg, { Line, Path } from 'react-native-svg';
import type { LevelTier } from '@/types';

export const TIER_COLORS: Record<LevelTier, string> = {
  easy: '#3fb96f',
  medium: '#ffa62b',
  hard: '#ff5757',
};

export function TierFlag({ tier, size = 24 }: { tier: LevelTier; size?: number }) {
  return (
    <Svg width={size} height={size * 1.15} viewBox="0 0 26 30" accessibilityElementsHidden>
      <Line x1="4" y1="3" x2="4" y2="27" stroke="#8c6239" strokeWidth="3.5" strokeLinecap="round" />
      <Path
        d="M6 3 L24 8.5 L6 14 Z"
        fill={TIER_COLORS[tier]}
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
