import { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Circle, Polygon, Path, Ellipse } from 'react-native-svg';
import type { MapNode } from './mapLayout';

interface SpriteProps {
  size: number;
}

function Tree({ size }: SpriteProps) {
  return (
    <Svg width={size} height={size * 1.25} viewBox="0 0 64 80">
      <Rect x="28" y="46" width="8" height="28" rx="4" fill="#a0764b" />
      <Circle cx="32" cy="28" r="20" fill="#4cb782" />
      <Circle cx="17" cy="38" r="12" fill="#5fcd94" />
      <Circle cx="47" cy="38" r="12" fill="#3da26e" />
      <Circle cx="26" cy="22" r="4" fill="#ffffff" opacity="0.25" />
    </Svg>
  );
}

function Pine({ size }: SpriteProps) {
  return (
    <Svg width={size} height={size * 1.4} viewBox="0 0 64 90">
      <Rect x="28" y="64" width="8" height="20" rx="4" fill="#8c6239" />
      <Polygon points="32,4 50,34 14,34" fill="#2f9d6a" />
      <Polygon points="32,22 54,54 10,54" fill="#37b078" />
      <Polygon points="32,42 58,72 6,72" fill="#43c286" />
    </Svg>
  );
}

function Flower({ size }: SpriteProps) {
  return (
    <Svg width={size} height={size * 1.3} viewBox="0 0 48 64">
      <Path d="M24 30 Q22 48 24 60" stroke="#4cb782" strokeWidth="4" fill="none" strokeLinecap="round" />
      <Path d="M24 44 Q14 42 10 36" stroke="#4cb782" strokeWidth="4" fill="none" strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <Circle
          key={deg}
          cx={24 + 9 * Math.cos((deg * Math.PI) / 180)}
          cy={18 + 9 * Math.sin((deg * Math.PI) / 180)}
          r="7"
          fill="#ff5d8f"
        />
      ))}
      <Circle cx="24" cy="18" r="6" fill="#ffc93c" />
    </Svg>
  );
}

function Bush({ size }: SpriteProps) {
  return (
    <Svg width={size} height={size * 0.7} viewBox="0 0 64 44">
      <Circle cx="18" cy="30" r="14" fill="#43c286" />
      <Circle cx="44" cy="30" r="14" fill="#37b078" />
      <Circle cx="31" cy="20" r="14" fill="#5fcd94" />
      <Circle cx="24" cy="30" r="2.5" fill="#ff5d8f" />
      <Circle cx="40" cy="24" r="2.5" fill="#ff5d8f" />
    </Svg>
  );
}

function Mushroom({ size }: SpriteProps) {
  return (
    <Svg width={size} height={size * 1.1} viewBox="0 0 48 52">
      <Rect x="18" y="26" width="12" height="20" rx="6" fill="#fff3df" />
      <Path d="M4 26 Q24 -8 44 26 Z" fill="#ff5d8f" />
      <Circle cx="16" cy="17" r="3.5" fill="#ffffff" />
      <Circle cx="30" cy="12" r="3" fill="#ffffff" />
      <Circle cx="36" cy="20" r="2.5" fill="#ffffff" />
    </Svg>
  );
}

function Cloud({ size }: SpriteProps) {
  return (
    <Svg width={size} height={size * 0.55} viewBox="0 0 80 44">
      <Ellipse cx="26" cy="30" rx="22" ry="13" fill="#ffffff" opacity="0.9" />
      <Ellipse cx="52" cy="28" rx="20" ry="12" fill="#ffffff" opacity="0.9" />
      <Ellipse cx="40" cy="18" rx="16" ry="12" fill="#ffffff" opacity="0.9" />
    </Svg>
  );
}

const SPRITES = [Tree, Pine, Flower, Bush, Mushroom];

interface SceneryItem {
  x: number;
  y: number;
  size: number;
  flip: boolean;
  Sprite: (props: SpriteProps) => React.JSX.Element;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function MapScenery({
  nodes,
  width,
  density = 'normal',
}: {
  nodes: MapNode[];
  width: number;
  /** "normal" plants ~1 sprite per segment; sparse enough for 100 levels. */
  density?: 'normal' | 'dense';
}) {
  const items = useMemo<SceneryItem[]>(() => {
    const out: SceneryItem[] = [];
    // Skip every other segment in normal mode to cut SVG count ~in half.
    const step = density === 'dense' ? 1 : 2;
    for (let i = 0; i < nodes.length - 1; i += step) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      const side = midX >= 50 ? -1 : 1;

      out.push({
        x: clamp(midX + side * (28 + ((i * 13) % 9)), 8, 92),
        y: midY + (((i * 29) % 21) - 10),
        size: 42 + (i % 3) * 10,
        flip: i % 2 === 0,
        Sprite: SPRITES[(i * 2 + 1) % SPRITES.length],
      });

      if (density === 'dense' && i % 2 === 0) {
        out.push({
          x: clamp(midX - side * (34 + ((i * 7) % 8)), 6, 94),
          y: midY + 26,
          size: 30 + ((i * 5) % 12),
          flip: i % 3 === 0,
          Sprite: SPRITES[(i * 3 + 4) % SPRITES.length],
        });
      }
    }
    return out;
  }, [nodes, density]);

  const clouds = useMemo(() => {
    if (nodes.length < 2) return [];
    // Cap clouds — was growing with levels/3 up to dozens of separate SVGs.
    return [
      { x: 15, y: nodes[0].y - 55, size: 64 },
      { x: 84, y: nodes[Math.min(2, nodes.length - 1)].y - 40, size: 52 },
      { x: 12, y: nodes[Math.min(5, nodes.length - 1)].y - 30, size: 58 },
      { x: 86, y: nodes[Math.min(8, nodes.length - 1)].y - 45, size: 48 },
    ];
  }, [nodes]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {clouds.map((c, i) => (
        <View
          key={`cloud-${i}`}
          style={{
            position: 'absolute',
            left: (c.x / 100) * width - c.size / 2,
            top: c.y - (c.size * 0.55) / 2,
          }}
        >
          <Cloud size={c.size} />
        </View>
      ))}
      {items.map((item, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: (item.x / 100) * width - item.size / 2,
            top: item.y - item.size / 2,
            transform: [{ scaleX: item.flip ? -1 : 1 }],
          }}
        >
          <item.Sprite size={item.size} />
        </View>
      ))}
    </View>
  );
}
