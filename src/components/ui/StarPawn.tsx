import Svg, { Path, Circle, Rect, G } from 'react-native-svg';
import type { RewardItemId } from '@/data/rewards';
import type { CharacterId } from '@/types';

interface StarPawnProps {
  size?: number;
  color?: string;
  characterId?: CharacterId;
  label?: string;
  items?: readonly RewardItemId[];
}

/** Map token: rounded star explorer with cosmetics. Pure SVG, no emojis. */
export function StarPawn({
  size = 56,
  color = '#ff5d8f',
  characterId = 'classic',
  label = 'Your explorer',
  items = [],
}: StarPawnProps) {
  const earned = new Set(items);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel={label}>
      {earned.has('trail-cape') ? (
        <Path
          d="M30 39 Q15 54 22 83 Q36 78 49 68 L45 38 Z"
          fill="#6c4ab6"
          stroke="#2b2140"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      ) : null}
      <Path
        d="M50 8 C56 8 60 16 64 26 C74 27 84 29 86 35 C88 41 82 48 76 55 C79 65 81 74 76 78 C71 82 62 79 52 76 C42 79 33 82 28 78 C23 74 25 65 28 55 C22 48 16 41 18 35 C20 29 30 27 40 26 C44 16 44 8 50 8 Z"
        fill={color}
        stroke="#2b2140"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {characterId === 'sprout' && (
        <>
          <Path d="M50 24 C43 12 47 5 52 4 C58 10 57 18 50 24Z" fill="#55a630" stroke="#2b2140" strokeWidth="3" />
          <Path d="M50 20 C57 10 65 11 68 14 C64 22 57 25 50 20Z" fill="#7bc950" stroke="#2b2140" strokeWidth="3" />
        </>
      )}
      {characterId === 'crown' && (
        <Path d="M35 28 L32 12 L43 19 L50 8 L57 19 L68 12 L65 29Z" fill="#ffc93c" stroke="#2b2140" strokeWidth="3" strokeLinejoin="round" />
      )}
      {characterId === 'wizard' && (
        <>
          <Path d="M31 30 L50 3 L70 31Z" fill="#6c4ab6" stroke="#2b2140" strokeWidth="3" strokeLinejoin="round" />
          <Circle cx="51" cy="13" r="3" fill="#ffc93c" />
          <Path d="M28 30 Q50 24 72 30" fill="none" stroke="#ffc93c" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {characterId === 'pirate' && (
        <>
          <Path d="M31 40 Q50 29 69 40" fill="#2b2140" />
          <Path d="M34 38 Q50 27 66 38" fill="none" stroke="#fff" strokeWidth="3" />
          <Rect x="53" y="40" width="14" height="12" rx="5" fill="#2b2140" />
          <Path d="M52 45 H68" stroke="#2b2140" strokeWidth="3" />
        </>
      )}
      {characterId === 'astronaut' && (
        <>
          <Path d="M29 35 Q50 18 71 35 L67 57 Q50 68 33 57Z" fill="#dff7ff" fillOpacity="0.82" stroke="#2b2140" strokeWidth="3" />
          <Path d="M34 34 Q50 23 66 34" fill="none" stroke="#fff" strokeWidth="3" opacity="0.9" />
        </>
      )}
      {characterId === 'artist' && (
        <>
          <Path d="M31 31 Q39 14 55 17 Q72 20 68 34 Q62 30 56 35 Q48 27 31 31Z" fill="#fff7ec" stroke="#2b2140" strokeWidth="3" />
          <Circle cx="43" cy="23" r="2.5" fill="#ff5d8f" />
          <Circle cx="51" cy="22" r="2.5" fill="#2ec4b6" />
          <Circle cx="59" cy="25" r="2.5" fill="#ffc93c" />
        </>
      )}
      {characterId === 'scholar' && (
        <>
          <Path d="M28 31 L50 21 L72 31 L50 41Z" fill="#4f2f96" stroke="#2b2140" strokeWidth="3" />
          <Path d="M68 32 V43" stroke="#ffc93c" strokeWidth="3" strokeLinecap="round" />
          <Circle cx="68" cy="45" r="3" fill="#ffc93c" />
        </>
      )}
      {characterId === 'butterfly' && (
        <>
          <Path d="M26 48 C10 34 8 62 28 63" fill="#ffc93c" stroke="#2b2140" strokeWidth="3" />
          <Path d="M74 48 C90 34 92 62 72 63" fill="#ffc93c" stroke="#2b2140" strokeWidth="3" />
          <Circle cx="20" cy="52" r="3" fill="#ff5d8f" />
          <Circle cx="80" cy="52" r="3" fill="#ff5d8f" />
        </>
      )}
      {characterId === 'superstar' && (
        <>
          <Path d="M29 42 Q37 34 45 42 L43 51 Q35 56 28 49Z" fill="#3478c9" stroke="#2b2140" strokeWidth="3" />
          <Path d="M55 42 Q63 34 71 42 L72 49 Q65 56 57 51Z" fill="#3478c9" stroke="#2b2140" strokeWidth="3" />
          <Path d="M44 44 H56" stroke="#2b2140" strokeWidth="3" />
        </>
      )}
      {earned.has('adventure-satchel') ? (
        <G stroke="#2b2140" strokeWidth="3" strokeLinejoin="round">
          <Path d="M34 34 Q63 50 69 69" fill="none" />
          <Path d="M63 64 Q76 62 78 72 L76 84 Q66 86 60 79 Z" fill="#d29a6b" />
          <Path d="M64 69 L76 70" />
        </G>
      ) : null}
      {earned.has('scout-scarf') ? (
        <G stroke="#2b2140" strokeWidth="3" strokeLinejoin="round">
          <Path d="M31 62 Q50 72 69 62 L65 72 Q50 80 35 72 Z" fill="#ff5d8f" />
          <Path d="M52 71 L61 88 L50 83 L44 90 L44 72 Z" fill="#ff5d8f" />
        </G>
      ) : null}
      <Circle cx="42" cy="46" r="5" fill="#2b2140" />
      <Circle cx="58" cy="46" r="5" fill="#2b2140" />
      <Circle cx="43.5" cy="44.5" r="1.6" fill="#fff" />
      <Circle cx="59.5" cy="44.5" r="1.6" fill="#fff" />
      <Path d="M40 58 Q50 68 60 58" fill="none" stroke="#2b2140" strokeWidth="4" strokeLinecap="round" />
      <Circle cx="35" cy="55" r="3.5" fill="#fff" opacity="0.5" />
      <Circle cx="65" cy="55" r="3.5" fill="#fff" opacity="0.5" />
      {earned.has('sun-glasses') ? (
        <G fill="#263b59" stroke="#2b2140" strokeWidth="2.5">
          <Path d="M33 41 H48 L47 51 Q40 57 35 51 Z" />
          <Path d="M52 41 H67 L65 51 Q60 57 53 51 Z" />
          <Path d="M48 44 Q50 42 52 44" fill="none" />
        </G>
      ) : null}
      {earned.has('baseball-cap') ? (
        <G stroke="#2b2140" strokeWidth="3.5" strokeLinejoin="round">
          <Path d="M30 29 Q34 10 53 11 Q68 13 70 30 Z" fill="#ffc93c" />
          <Path d="M46 29 Q66 25 79 32 Q67 38 48 35 Z" fill="#ffc93c" />
          <Path d="M52 12 L50 28" fill="none" opacity="0.45" />
        </G>
      ) : null}
      {earned.has('rain-boots') ? (
        <G fill="#2ec4b6" stroke="#2b2140" strokeWidth="3.5" strokeLinejoin="round">
          <Path d="M29 72 L43 75 L41 88 Q32 94 24 87 L28 82 Z" />
          <Path d="M57 75 L71 72 L72 82 L76 87 Q68 94 59 88 Z" />
        </G>
      ) : null}
    </Svg>
  );
}
