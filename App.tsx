import React, { useEffect } from 'react';
import { Text, TextInput } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UserProvider } from './src/store/UserContext';
import AppNavigator from './src/navigation/AppNavigator';
import { configureNotifications } from './src/utils/notifications';

// Prevent system font scaling from breaking layouts on accessibility-heavy devices.
// Cast through unknown because RN 0.76 types don't expose defaultProps on Text/TextInput.
type WithScaling = { defaultProps?: { allowFontScaling?: boolean } };
(Text as unknown as WithScaling).defaultProps = { allowFontScaling: false };
(TextInput as unknown as WithScaling).defaultProps = { allowFontScaling: false };

export default function App() {
  useEffect(() => { configureNotifications().catch(() => {}); }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <UserProvider>
          <StatusBar style="light" translucent backgroundColor="transparent" />
          <AppNavigator />
        </UserProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
