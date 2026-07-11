# French Adventure (Mobile)

Expo SDK 57 mobile port of [kids-language-tutor-app](../kids-language-tutor-app) — a Candyland-style French learning game for kids.

## Features (parity with web)

- Two player profiles with rename, character, and color
- 100-level winding map with easy / medium / hard tiers
- 500 questions across math, science, colours, shapes, measurements
- Timer, French TTS, English hints, lives, stars, points
- Leaderboard, progress reset, score reset
- Sound effects + looping Frère Jacques music
- Offline progress via AsyncStorage

## Run

```bash
npm install
npm start
```

Then press `i` for iOS Simulator, `a` for Android, or scan the QR code with Expo Go (SDK 57).

```bash
npm run ios
npm run android
```

## Project layout

- `src/app/` — Expo Router screens
- `src/data/` — curriculum & level logic (ported from web)
- `src/state/` — progress / profiles / attempts + storage adapter
- `src/components/` — native UI (map, quiz, player select, leaderboard)
- `src/audio/` — SFX and music via `expo-audio`
- `assets/audio/` — generated WAV assets

## Tech

Expo SDK 57 · Expo Router · React Native · TypeScript · react-native-svg · Reanimated · expo-speech · expo-audio · AsyncStorage · Fredoka + Nunito
