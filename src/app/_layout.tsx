import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Fredoka_400Regular,
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
} from '@expo-google-fonts/fredoka';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LocaleProvider } from '@/i18n/LocaleContext';
import { SettingsProvider } from '@/audio/SettingsContext';
import { hydrateStorage } from '@/state/storage';
import { colors } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [storageReady, setStorageReady] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_400Regular,
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  useEffect(() => {
    void hydrateStorage().then(() => setStorageReady(true));
  }, []);

  useEffect(() => {
    if ((fontsLoaded || fontError) && storageReady) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, storageReady]);

  if ((!fontsLoaded && !fontError) || !storageReady) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.grape} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <LocaleProvider>
        <SettingsProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.cream },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="leaderboard" />
            <Stack.Screen name="play/[profileId]/index" />
            <Stack.Screen name="play/[profileId]/level/[levelId]" />
          </Stack>
        </SettingsProvider>
      </LocaleProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cream,
  },
});
