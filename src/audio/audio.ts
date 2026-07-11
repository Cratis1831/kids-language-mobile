import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

// Sound effects and looping music via expo-audio. Public API mirrors the web app.

let soundOn = true;
let musicOn = true;
let musicPlayer: AudioPlayer | null = null;
let ready = false;

const sfxSources = {
  click: require('../../assets/audio/click.wav'),
  correct: require('../../assets/audio/correct.wav'),
  wrong: require('../../assets/audio/wrong.wav'),
  levelDone: require('../../assets/audio/level-done.wav'),
  perfect: require('../../assets/audio/perfect.wav'),
  hop: require('../../assets/audio/hop.wav'),
} as const;

const musicSource = require('../../assets/audio/music-loop.wav');

type SfxName = keyof typeof sfxSources;

const sfxPlayers = new Map<SfxName, AudioPlayer>();

async function ensureReady(): Promise<void> {
  if (ready) return;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
      shouldPlayInBackground: false,
    });
  } catch {
    // Mode setup failed — still try to play.
  }
  ready = true;
}

function getSfxPlayer(name: SfxName): AudioPlayer | null {
  try {
    let player = sfxPlayers.get(name);
    if (!player) {
      player = createAudioPlayer(sfxSources[name], { keepAudioSessionActive: true });
      player.volume = 0.9;
      sfxPlayers.set(name, player);
    }
    return player;
  } catch {
    return null;
  }
}

function playSfx(name: SfxName): void {
  if (!soundOn) return;
  void ensureReady().then(() => {
    const player = getSfxPlayer(name);
    if (!player) return;
    try {
      void player.seekTo(0).then(() => player.play());
    } catch {
      try {
        player.play();
      } catch {
        // ignore
      }
    }
  });
}

export function setSoundOn(on: boolean): void {
  soundOn = on;
}

export function setMusicOn(on: boolean): void {
  musicOn = on;
  if (!on) stopMusic();
}

export const sfx = {
  click(): void {
    playSfx('click');
  },
  correct(): void {
    playSfx('correct');
  },
  wrong(): void {
    playSfx('wrong');
  },
  levelDone(): void {
    playSfx('levelDone');
  },
  perfect(): void {
    playSfx('perfect');
  },
  hop(): void {
    playSfx('hop');
  },
};

export function startMusic(): void {
  if (!musicOn) return;
  void ensureReady().then(() => {
    if (!musicOn) return;
    try {
      if (!musicPlayer) {
        musicPlayer = createAudioPlayer(musicSource, { keepAudioSessionActive: true });
        musicPlayer.loop = true;
        musicPlayer.volume = 0.35;
      }
      if (!musicPlayer.playing) musicPlayer.play();
    } catch {
      // ignore
    }
  });
}

export function stopMusic(): void {
  try {
    musicPlayer?.pause();
  } catch {
    // ignore
  }
}

/** Pause background music without flipping the user preference (app background). */
export function pauseMusic(): void {
  stopMusic();
}

/** Resume if the user still wants music on. */
export function resumeMusic(): void {
  if (musicOn) startMusic();
}

export function isMusicEnabled(): boolean {
  return musicOn;
}
