/** Runtime `require` target — avoids expo-font main entry (FontHooks). */
declare module 'expo-font/build/Font.js' {
  export function loadAsync(
    fontModuleOrFontMap: string | Record<string, unknown>,
    maybeAsset?: unknown
  ): Promise<void>;
}
