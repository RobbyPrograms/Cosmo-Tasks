/**
 * Loads Google fonts without importing @expo-google-fonts package index.js
 * (those re-export useFonts, which pulls expo-font barrel and FontHooks Metro issues on some setups).
 */
import SpaceMono_400Regular from '@expo-google-fonts/space-mono/400Regular/SpaceMono_400Regular.ttf';
import SpaceMono_700Bold from '@expo-google-fonts/space-mono/700Bold/SpaceMono_700Bold.ttf';
import VT323_400Regular from '@expo-google-fonts/vt323/400Regular/VT323_400Regular.ttf';

const map = {
  VT323_400Regular,
  SpaceMono_400Regular,
  SpaceMono_700Bold,
};

export async function loadAppFonts(): Promise<void> {
  const { loadAsync } = require('expo-font/build/Font.js') as {
    loadAsync: (fonts: typeof map) => Promise<void>;
  };
  await loadAsync(map);
}
