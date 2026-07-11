import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { View, Text, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { Lock, Star } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import type { CharacterId, Level, Progress } from '@/types';
import { sfx } from '@/audio/audio';
import { earnedRewardItems } from '@/data/rewards';
import { colors, fonts, shadows } from '@/theme/tokens';
import { StarPawn } from '@/components/ui/StarPawn';
import { buildMapLayout } from './mapLayout';
import { MapScenery } from './MapScenery';
import { TierFlag } from './TierFlag';

interface GameMapProps {
  levels: Level[];
  progress: Progress;
  pawnLevel: number;
  pawnColor: string;
  pawnCharacterId: CharacterId;
  onSelect: (levelId: number) => void;
  onLockedSelect?: (levelId: number) => void;
  levelLabel: string;
  lockedLabel: string;
  completedLabel: string;
  interactive?: boolean;
  onPawnMoveComplete?: () => void;
  /**
   * Lightweight mode for the level-complete hop: no scenery, no press handlers,
   * only a window of nearby levels. Far cheaper than mounting the full map mid-animation.
   */
  lite?: boolean;
  /** Center of the lite window (1-based level id). Defaults to pawnLevel. */
  focusLevel?: number;
  /** How many levels before/after focus to keep in lite mode. */
  focusRadius?: number;
}

/** Matches web `transition-all duration-700` for node-to-node travel. */
const PAWN_MOVE_MS = 750;

const PawnToken = memo(function PawnToken({
  color,
  characterId,
  items,
  left,
  top,
  hopping,
}: {
  color: string;
  characterId: CharacterId;
  items: ReturnType<typeof earnedRewardItems>;
  left: number;
  top: number;
  hopping: boolean;
}) {
  const posX = useSharedValue(left);
  const posY = useSharedValue(top);
  const bounce = useSharedValue(0);
  const flip = useSharedValue(0);
  const hopArc = useSharedValue(0);
  const isHopping = useSharedValue(0);
  const initialized = useRef(false);

  // Idle bounce + occasional somersault (paused visually while hopping).
  useEffect(() => {
    bounce.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 700, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    flip.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 6200 }),
        withTiming(360, { duration: 750, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    return () => {
      cancelAnimation(bounce);
      cancelAnimation(flip);
    };
  }, [bounce, flip]);

  // Slide from previous node → next node (web: CSS transition on left/top).
  useEffect(() => {
    if (!initialized.current) {
      posX.value = left;
      posY.value = top;
      initialized.current = true;
      return;
    }
    posX.value = withTiming(left, {
      duration: PAWN_MOVE_MS,
      easing: Easing.out(Easing.cubic),
    });
    posY.value = withTiming(top, {
      duration: PAWN_MOVE_MS,
      easing: Easing.out(Easing.cubic),
    });
  }, [left, top, posX, posY]);

  // Arc hop on top of the slide (web: .pawn-hop keyframes).
  useEffect(() => {
    if (hopping) {
      isHopping.value = 1;
      hopArc.value = withSequence(
        withTiming(-48, { duration: 280, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 420, easing: Easing.in(Easing.quad) }),
      );
    } else {
      isHopping.value = 0;
      hopArc.value = 0;
    }
  }, [hopping, hopArc, isHopping]);

  const style = useAnimatedStyle(() => {
    const idleY = isHopping.value ? 0 : bounce.value;
    return {
      transform: [
        { translateX: posX.value },
        { translateY: posY.value + hopArc.value + idleY },
        { rotate: `${flip.value}deg` },
      ],
    };
  });

  return (
    <Animated.View style={[styles.pawn, style]} pointerEvents="none">
      <StarPawn size={64} color={color} characterId={characterId} items={items} />
    </Animated.View>
  );
});

function FrontierPulse({ active, children }: { active: boolean; children: ReactNode }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    if (active) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 850, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 850, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
    } else {
      cancelAnimation(scale);
      scale.value = 1;
    }
    return () => cancelAnimation(scale);
  }, [active, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

const LevelNode = memo(function LevelNode({
  levelId,
  tier,
  left,
  top,
  unlocked,
  completed,
  playable,
  isFrontier,
  stars,
  interactive,
  lite,
  levelLabel,
  lockedLabel,
  completedLabel,
  onSelect,
  onLockedSelect,
}: {
  levelId: number;
  tier: Level['tier'];
  left: number;
  top: number;
  unlocked: boolean;
  completed: boolean;
  playable: boolean;
  isFrontier: boolean;
  stars: number | undefined;
  interactive: boolean;
  lite: boolean;
  levelLabel: string;
  lockedLabel: string;
  completedLabel: string;
  onSelect: (id: number) => void;
  onLockedSelect?: (id: number) => void;
}) {
  const circle = (
    <View
      style={[
        styles.nodeCircle,
        unlocked
          ? {
              backgroundColor: completed ? colors.lagoon : colors.grape,
              ...(lite ? undefined : shadows.nub),
            }
          : styles.nodeLocked,
      ]}
    >
      <Text style={styles.nodeText}>{levelId}</Text>
    </View>
  );

  const body =
    interactive && !lite ? (
      <Pressable
        onPress={() => {
          if (playable) {
            sfx.click();
            onSelect(levelId);
          } else {
            onLockedSelect?.(levelId);
          }
        }}
        accessibilityLabel={
          completed
            ? `${levelLabel} ${levelId} — ${completedLabel}`
            : unlocked
              ? `${levelLabel} ${levelId}`
              : `${levelLabel} ${levelId} — ${lockedLabel}`
        }
        style={({ pressed }) => pressed && playable && { transform: [{ scale: 0.94 }] }}
      >
        {isFrontier ? <FrontierPulse active>{circle}</FrontierPulse> : circle}
      </Pressable>
    ) : (
      circle
    );

  return (
    <View
      style={[styles.nodeBtn, { left: left - 34, top: top - 34 }]}
      pointerEvents={lite ? 'none' : 'auto'}
    >
      {body}
      {!unlocked && !lite && (
        <View style={styles.lockBadge} pointerEvents="none">
          <Lock size={12} color={colors.white} />
        </View>
      )}
      {!lite && (
        <View style={styles.flag} pointerEvents="none">
          <TierFlag tier={tier} size={20} />
        </View>
      )}
      {stars !== undefined && !lite && (
        <View style={styles.starsRow} pointerEvents="none">
          {Array.from({ length: 3 }).map((_, i) => (
            <Star
              key={i}
              size={14}
              strokeWidth={2}
              color={i < stars ? colors.sunshine : colors.mist}
              fill={i < stars ? colors.sunshine : colors.cream}
            />
          ))}
        </View>
      )}
    </View>
  );
});

export function GameMap({
  levels,
  progress,
  pawnLevel,
  pawnColor,
  pawnCharacterId,
  onSelect,
  onLockedSelect,
  levelLabel,
  lockedLabel,
  completedLabel,
  interactive = true,
  onPawnMoveComplete,
  lite = false,
  focusLevel,
  focusRadius = 2,
}: GameMapProps) {
  const { width: windowWidth } = useWindowDimensions();
  const mapWidth = Math.min(windowWidth - 32, 420);

  // Full map uses the shared layout; lite hop builds a tiny local path (~5 nodes).
  const focus = focusLevel ?? pawnLevel;
  const windowStart = lite ? Math.max(1, focus - focusRadius) : 1;
  const windowEnd = lite ? Math.min(levels.length, focus + focusRadius) : levels.length;
  const windowCount = windowEnd - windowStart + 1;

  const layout = useMemo(() => {
    if (lite) return buildMapLayout(windowCount);
    return buildMapLayout(levels.length);
  }, [lite, windowCount, levels.length]);

  const visibleLevels = useMemo(() => {
    if (!lite) return levels;
    return levels.filter((l) => l.id >= windowStart && l.id <= windowEnd);
  }, [levels, lite, windowStart, windowEnd]);

  // Map global level id → local layout index for lite windows.
  const localIndex = (levelId: number) => (lite ? levelId - windowStart : levelId - 1);

  const pawnLocal = localIndex(Math.min(Math.max(pawnLevel, windowStart), windowEnd));
  const pawnNode = layout.nodes[pawnLocal];
  const rewardItems = useMemo(() => earnedRewardItems(progress), [progress]);

  const [hopping, setHopping] = useState(false);
  const prevPawnLevel = useRef(pawnLevel);
  const hopCallbackRef = useRef(onPawnMoveComplete);
  hopCallbackRef.current = onPawnMoveComplete;

  useEffect(() => {
    if (prevPawnLevel.current !== pawnLevel) {
      prevPawnLevel.current = pawnLevel;
      setHopping(true);
      sfx.hop();
      // Wait for the full node-to-node slide (not just the vertical arc).
      const timer = setTimeout(() => {
        setHopping(false);
        hopCallbackRef.current?.();
      }, PAWN_MOVE_MS + 40);
      return () => clearTimeout(timer);
    }
  }, [pawnLevel]);

  // Target position for the pawn (animated inside PawnToken, not snapped).
  const pawnLeft = pawnNode ? (pawnNode.x / 100) * mapWidth - 32 : 0;
  const pawnTop = pawnNode ? pawnNode.y - 58 : 0;

  return (
    <View style={[styles.container, { width: mapWidth, height: layout.height }]}>
      <Svg
        width={mapWidth}
        height={layout.height}
        viewBox={`0 0 100 ${layout.height}`}
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Path
          d={layout.pathD}
          fill="none"
          stroke={colors.creamDeep}
          strokeWidth={22}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d={layout.pathD}
          fill="none"
          stroke={colors.mist}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray="1 14"
        />
      </Svg>

      {!lite && <MapScenery nodes={layout.nodes} width={mapWidth} density="normal" />}

      {visibleLevels.map((level) => {
        const node = layout.nodes[localIndex(level.id)];
        if (!node) return null;
        const unlocked = level.id <= progress.unlockedLevel;
        const completed = level.id < progress.unlockedLevel;
        const playable = unlocked && !completed;
        const isFrontier = playable && level.id === progress.unlockedLevel;
        const stars = progress.stars[level.id];
        const left = (node.x / 100) * mapWidth;
        return (
          <LevelNode
            key={level.id}
            levelId={level.id}
            tier={level.tier}
            left={left}
            top={node.y}
            unlocked={unlocked}
            completed={completed}
            playable={playable}
            isFrontier={isFrontier}
            stars={stars}
            interactive={interactive}
            lite={lite}
            levelLabel={levelLabel}
            lockedLabel={lockedLabel}
            completedLabel={completedLabel}
            onSelect={onSelect}
            onLockedSelect={onLockedSelect}
          />
        );
      })}

      {pawnNode && (
        <PawnToken
          color={pawnColor}
          characterId={pawnCharacterId}
          items={rewardItems}
          left={pawnLeft}
          top={pawnTop}
          hopping={hopping}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    position: 'relative',
  },
  nodeBtn: {
    position: 'absolute',
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeLocked: {
    backgroundColor: 'rgba(183,173,214,0.5)',
    borderColor: 'rgba(255,255,255,0.7)',
  },
  nodeText: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.cream,
  },
  lockBadge: {
    position: 'absolute',
    bottom: -2,
    left: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.white,
    backgroundColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flag: {
    position: 'absolute',
    right: -14,
    top: -18,
  },
  starsRow: {
    position: 'absolute',
    bottom: -12,
    flexDirection: 'row',
    gap: 1,
  },
  pawn: {
    position: 'absolute',
    left: 0,
    top: 0,
    zIndex: 10,
    width: 64,
    height: 64,
  },
});
