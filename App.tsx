/**
 * Aspiring Communities — DomeSpace mosque app
 * React Native CLI (no Expo)
 */
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import { ThemeProvider } from './src/context/ThemeContext';
import { StoreProvider } from './src/context/StoreContext';
import { NotificationsProvider } from './src/context/NotificationsContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppProvider>
          <StoreProvider>
            <NotificationsProvider>
              <RootNavigator />
            </NotificationsProvider>
          </StoreProvider>
        </AppProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
