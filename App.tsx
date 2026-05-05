import type { Session } from '@supabase/supabase-js';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { C } from './app/constants/design';
import { FONT_MONO } from './app/fonts';
import { isSupabaseConfigured, supabase } from './app/lib/supabase';
import { loadAppFonts } from './app/loadAppFonts';
import { CosmoProvider } from './app/providers/CosmoContext';
import { CrewLogScreen } from './app/screens/CrewLogScreen';
import { GalaxyMapScreen } from './app/screens/GalaxyMapScreen';
import { LaunchPadScreen } from './app/screens/LaunchPadScreen';
import { LoginScreen } from './app/screens/LoginScreen';
import { MissionControlScreen } from './app/screens/MissionControlScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const NavTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: C.bg,
    card: C.bg,
    border: C.border,
    primary: C.primary,
    text: C.textPrimary,
  },
};

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: C.bg },
        headerTintColor: C.textPrimary,
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 2 },
        tabBarStyle: {
          backgroundColor: C.card,
          borderTopColor: C.border,
        },
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.textTertiary,
        tabBarLabelStyle: {
          fontFamily: FONT_MONO,
          fontSize: 8,
          letterSpacing: 1,
        },
      }}
    >
      <Tabs.Screen
        name="LaunchPad"
        component={LaunchPadScreen}
        options={{
          title: 'LAUNCH PAD',
          tabBarLabel: 'LAUNCH PAD',
          tabBarIcon: ({ color }) => <TabGlyph color={color} glyph="//" />,
        }}
      />
      <Tabs.Screen
        name="GalaxyMap"
        component={GalaxyMapScreen}
        options={{
          title: 'GALAXY MAP',
          tabBarLabel: 'GALAXY MAP',
          tabBarIcon: ({ color }) => <TabGlyph color={color} glyph="O" />,
        }}
      />
      <Tabs.Screen
        name="CrewLog"
        component={CrewLogScreen}
        options={{
          title: 'CREW LOG',
          tabBarLabel: 'CREW LOG',
          tabBarIcon: ({ color }) => <TabGlyph color={color} glyph="*" />,
        }}
      />
    </Tabs.Navigator>
  );
}

function TabGlyph({ color, glyph }: { color: string; glyph: string }) {
  return (
    <Text style={{ color, fontFamily: FONT_MONO, fontSize: 14, letterSpacing: 0 }}>{glyph}</Text>
  );
}

function MainStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen
        name="MissionControl"
        component={MissionControlScreen}
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const configured = isSupabaseConfigured();
  const [session, setSession] = useState<Session | null>(null);
  const [authBoot, setAuthBoot] = useState(!configured);

  useEffect(() => {
    let cancelled = false;
    loadAppFonts()
      .then(() => {
        if (!cancelled) setFontsLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setFontsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!configured) {
      setAuthBoot(true);
      return;
    }
    let cancelled = false;
    supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) {
        setSession(data.session ?? null);
        setAuthBoot(true);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, next) => {
      setSession(next);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [configured]);

  const showApp = !configured || session;

  if (!fontsLoaded) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={C.primary} />
      </View>
    );
  }

  if (configured && !authBoot) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={C.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <NavigationContainer theme={NavTheme}>
          {showApp ? (
            <CosmoProvider>
              <MainStack />
            </CosmoProvider>
          ) : (
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Login" component={LoginScreen} />
            </Stack.Navigator>
          )}
        </NavigationContainer>
        <StatusBar style="light" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.bg,
  },
});
