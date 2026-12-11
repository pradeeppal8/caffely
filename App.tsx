/**
 * Aspiring Communities — DomeSpace mosque app
 * React Native CLI (no Expo)
 */
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import { ThemeProvider } from './src/context/ThemeContext';
import { StoreProvider } from './src/context/StoreContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppProvider>
          <StoreProvider>
            <RootNavigator />
          </StoreProvider>
        </AppProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
