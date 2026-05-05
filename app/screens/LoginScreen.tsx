import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MonoText } from '../components/MonoText';
import { PixelText } from '../components/PixelText';
import { C } from '../constants/design';
import { FONT_MONO } from '../fonts';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

/**
 * CALLSIGN = email for Supabase. ACCESS CODE = password.
 */
export function LoginScreen() {
  const [callsign, setCallsign] = useState('');
  const [access, setAccess] = useState('');
  const [busy, setBusy] = useState(false);

  const signIn = async () => {
    if (!isSupabaseConfigured()) {
      Alert.alert(
        'MISSION CONTROL',
        'Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env, then restart Expo.'
      );
      return;
    }
    const email = callsign.trim();
    if (!email || !access) {
      Alert.alert('MISSION CONTROL', 'Enter callsign (email) and access code.');
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: access,
    });
    setBusy(false);
    if (error) {
      Alert.alert('AUTH FAILED', error.message);
    }
  };

  const signUp = async () => {
    if (!isSupabaseConfigured()) {
      Alert.alert('MISSION CONTROL', 'Add Supabase keys to .env first.');
      return;
    }
    const email = callsign.trim();
    if (!email || !access) {
      Alert.alert('MISSION CONTROL', 'Enter callsign (email) and access code.');
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email,
      password: access,
    });
    setBusy(false);
    if (error) {
      Alert.alert('ENLIST FAILED', error.message);
      return;
    }
    Alert.alert(
      'MISSION CONTROL',
      'Check mail if confirmation is required; otherwise you are cleared for launch.'
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.hero}>
          <PixelText style={styles.logo}>COSMO</PixelText>
          <MonoText caps style={styles.tag}>
            FLIGHT COMPUTER // STANDBY
          </MonoText>
        </View>

        <View style={styles.form}>
          <MonoText caps style={styles.label}>
            CALLSIGN
          </MonoText>
          <TextInput
            style={styles.input}
            placeholder="ID@DEEP-SPACE.NET"
            placeholderTextColor={C.textTertiary}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            value={callsign}
            onChangeText={setCallsign}
          />

          <MonoText caps style={styles.label}>
            ACCESS CODE
          </MonoText>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor={C.textTertiary}
            secureTextEntry
            value={access}
            onChangeText={setAccess}
          />

          <Pressable
            style={[styles.primary, busy && styles.dim]}
            onPress={() => void signIn()}
            disabled={busy}
            accessibilityRole="button"
          >
            <MonoText caps style={styles.primaryTxt}>
              AUTHENTICATE
            </MonoText>
          </Pressable>

          <Pressable
            style={[styles.secondary, busy && styles.dim]}
            onPress={() => void signUp()}
            disabled={busy}
            accessibilityRole="button"
          >
            <MonoText caps style={styles.secondaryTxt}>
              ENLIST (NEW ACCOUNT)
            </MonoText>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },
  flex: {
    flex: 1,
    paddingHorizontal: 22,
    justifyContent: 'center',
    gap: 28,
  },
  hero: {
    gap: 12,
  },
  logo: {
    fontSize: 56,
    color: C.textPrimary,
    letterSpacing: 6,
  },
  tag: {
    fontSize: 12,
    letterSpacing: 2,
    color: C.textSecondary,
  },
  form: {
    gap: 8,
  },
  label: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.textSecondary,
    marginTop: 8,
  },
  input: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: C.textPrimary,
    fontSize: 13,
    fontFamily: FONT_MONO,
  },
  primary: {
    marginTop: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: C.primary,
    backgroundColor: C.hover,
    alignItems: 'center',
  },
  primaryTxt: {
    fontSize: 12,
    letterSpacing: 2,
    color: C.primary,
  },
  secondary: {
    marginTop: 10,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
  },
  secondaryTxt: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.textSecondary,
  },
  dim: {
    opacity: 0.5,
  },
});
