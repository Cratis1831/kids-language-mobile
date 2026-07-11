import { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, Pencil, Star, Trophy } from 'lucide-react-native';
import {
  CHARACTER_COLORS,
  CHARACTER_IDS,
  loadProfiles,
  renameProfile,
  updateProfileAppearance,
} from '@/state/profiles';
import { loadProgress, totalPoints, totalStars } from '@/state/progress';
import { useLocale } from '@/i18n/LocaleContext';
import { useAudioSettings } from '@/audio/SettingsContext';
import { LangToggle } from '@/components/ui/LangToggle';
import { SoundToggles } from '@/components/ui/SoundToggles';
import { StarPawn } from '@/components/ui/StarPawn';
import { PressableScale } from '@/components/ui/PressableScale';
import { earnedRewardItems } from '@/data/rewards';
import { colors, fonts, radii, shadows } from '@/theme/tokens';
import { sfx } from '@/audio/audio';

export default function PlayerSelectScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { ui, uiLocale } = useLocale();
  const { kickstartMusic } = useAudioSettings();
  const [profiles, setProfiles] = useState(loadProfiles);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  const characterNames =
    uiLocale === 'fr'
      ? [
          'Classique',
          'Pousse',
          'Couronne',
          'Magicien',
          'Pirate',
          'Astronaute',
          'Artiste',
          'Diplômé',
          'Papillon',
          'Super étoile',
        ]
      : [
          'Classic',
          'Sprout',
          'Crown',
          'Wizard',
          'Pirate',
          'Astronaut',
          'Artist',
          'Scholar',
          'Butterfly',
          'Superstar',
        ];
  const colorNames =
    uiLocale === 'fr'
      ? ['Lagon', 'Baie', 'Raisin', 'Océan', 'Mandarine', 'Soleil', 'Feuille', 'Fruit du dragon']
      : CHARACTER_COLORS.map(({ name }) => name);

  const startEdit = (id: string, currentName: string) => {
    setEditingId(id);
    setDraftName(currentName);
  };

  const saveEdit = () => {
    if (!editingId) return;
    setProfiles(renameProfile(editingId, draftName));
    setEditingId(null);
  };

  const updateAppearance = (
    id: string,
    characterId: (typeof CHARACTER_IDS)[number],
    color: string,
  ) => {
    setProfiles(updateProfileAppearance(id, characterId, color));
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.title}>{ui.appTitle}</Text>
        <Text style={styles.tagline}>{ui.appTagline}</Text>
        <View style={styles.toggles}>
          <LangToggle />
          <SoundToggles />
        </View>
      </View>

      <Text style={styles.choose}>{ui.choosePlayer}</Text>

      <View style={styles.cards}>
        {profiles.map((profile) => {
          const progress = loadProgress(profile.id);
          const rewardItems = earnedRewardItems(progress);
          const points = totalPoints(progress);
          const stars = totalStars(progress);
          const isEditing = editingId === profile.id;

          return (
            <View key={profile.id} style={[styles.card, shadows.pop]}>
              {!isEditing && (
                <Pressable
                  onPress={() => startEdit(profile.id, profile.name)}
                  style={styles.editBtn}
                  accessibilityLabel={`${ui.customizeCharacter}: ${profile.name}`}
                >
                  <Pencil size={18} color="rgba(43,33,64,0.6)" />
                </Pressable>
              )}

              {isEditing ? (
                <View style={styles.editBody}>
                  <View
                    style={[
                      styles.avatarRing,
                      { backgroundColor: `${profile.color}22` },
                    ]}
                  >
                    <StarPawn
                      size={96}
                      color={profile.color}
                      characterId={profile.characterId}
                      label={profile.name}
                      items={rewardItems}
                    />
                  </View>
                  <TextInput
                    value={draftName}
                    onChangeText={setDraftName}
                    maxLength={20}
                    autoFocus
                    accessibilityLabel={ui.editName}
                    style={styles.nameInput}
                    onSubmitEditing={saveEdit}
                  />
                  <Text style={styles.fieldLabel}>{ui.chooseCharacter}</Text>
                  <View style={styles.charGrid}>
                    {CHARACTER_IDS.map((characterId, index) => {
                      const selected = profile.characterId === characterId;
                      return (
                        <Pressable
                          key={characterId}
                          accessibilityLabel={characterNames[index]}
                          onPress={() =>
                            updateAppearance(profile.id, characterId, profile.color)
                          }
                          style={[
                            styles.charCell,
                            selected && styles.charCellSelected,
                          ]}
                        >
                          <StarPawn
                            size={42}
                            color={profile.color}
                            characterId={characterId}
                            label={characterNames[index]}
                          />
                        </Pressable>
                      );
                    })}
                  </View>
                  <Text style={styles.fieldLabel}>{ui.chooseColor}</Text>
                  <View style={styles.colorRow}>
                    {CHARACTER_COLORS.map(({ value }, index) => {
                      const selected = profile.color.toLowerCase() === value;
                      return (
                        <Pressable
                          key={value}
                          accessibilityLabel={colorNames[index]}
                          onPress={() =>
                            updateAppearance(profile.id, profile.characterId, value)
                          }
                          style={[
                            styles.colorDot,
                            { backgroundColor: value },
                            selected && styles.colorDotSelected,
                          ]}
                        >
                          {selected ? (
                            <Check size={20} color={colors.white} strokeWidth={4} />
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </View>
                  <Pressable onPress={saveEdit} style={styles.saveBtn}>
                    <Check size={18} color={colors.white} />
                    <Text style={styles.saveLabel}>{ui.save}</Text>
                  </Pressable>
                </View>
              ) : (
                <PressableScale
                  onPress={() => {
                    sfx.click();
                    kickstartMusic();
                    router.push(`/play/${profile.id}`);
                  }}
                  style={styles.playBody}
                >
                  <View
                    style={[
                      styles.avatarRing,
                      { backgroundColor: `${profile.color}22` },
                    ]}
                  >
                    <StarPawn
                      size={96}
                      color={profile.color}
                      characterId={profile.characterId}
                      label={profile.name}
                      items={rewardItems}
                    />
                  </View>
                  <Text style={styles.playerName}>{profile.name}</Text>
                  <View style={styles.stats}>
                    <View style={styles.stat}>
                      <Star size={16} color={colors.sunshine} fill={colors.sunshine} />
                      <Text style={styles.statText}>{stars}</Text>
                    </View>
                    <Text style={styles.pointsText}>
                      {points} {ui.points}
                    </Text>
                  </View>
                </PressableScale>
              )}
            </View>
          );
        })}
      </View>

      <PressableScale
        onPress={() => {
          sfx.click();
          router.push('/leaderboard');
        }}
        style={styles.leaderboardBtn}
      >
        <View style={styles.leaderboardInner}>
          <Trophy size={22} color={colors.ink} />
          <Text style={styles.leaderboardLabel}>{ui.leaderboard}</Text>
        </View>
      </PressableScale>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.cream },
  content: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  header: { alignItems: 'center', marginBottom: 24, width: '100%' },
  title: {
    fontFamily: fonts.display,
    fontSize: 36,
    color: colors.grape,
    textAlign: 'center',
  },
  tagline: {
    marginTop: 6,
    fontFamily: fonts.displayMedium,
    fontSize: 18,
    color: 'rgba(43,33,64,0.7)',
  },
  toggles: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  choose: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.ink,
    marginBottom: 16,
  },
  cards: { width: '100%', maxWidth: 420, gap: 20 },
  card: {
    borderRadius: radii.blob,
    backgroundColor: colors.white,
    padding: 24,
    position: 'relative',
  },
  editBtn: {
    position: 'absolute',
    right: 14,
    top: 14,
    zIndex: 2,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.creamDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBody: { alignItems: 'center' },
  playBody: { alignItems: 'center' },
  avatarRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  nameInput: {
    width: '100%',
    maxWidth: 220,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: colors.grape,
    backgroundColor: colors.cream,
    paddingHorizontal: 12,
    paddingVertical: 8,
    textAlign: 'center',
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.ink,
  },
  fieldLabel: {
    marginTop: 16,
    marginBottom: 8,
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.ink,
    alignSelf: 'flex-start',
  },
  charGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  charCell: {
    width: 56,
    height: 56,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: 'transparent',
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  charCellSelected: {
    borderColor: colors.grape,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  colorDot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDotSelected: {
    borderColor: colors.grape,
  },
  saveBtn: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.lagoon,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  saveLabel: {
    fontFamily: fonts.displaySemi,
    color: colors.white,
    fontSize: 16,
  },
  playerName: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.ink,
  },
  stats: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: {
    fontFamily: fonts.bodySemi,
    color: 'rgba(43,33,64,0.6)',
  },
  pointsText: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.grape,
  },
  leaderboardBtn: {
    marginTop: 28,
    backgroundColor: colors.sunshine,
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 14,
    shadowColor: '#e0a500',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  leaderboardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  leaderboardLabel: {
    fontFamily: fonts.displaySemi,
    fontSize: 18,
    color: colors.ink,
  },
});

