// App.tsx
import React, { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { NavigationContainerRef } from '@react-navigation/native';

import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { KeptProvider } from './src/context/KeptContext';
import { ElderlyMaintenanceProvider } from './src/context/ElderlyMaintenanceContext';
import { RootNavigator, RootStackParamList } from './src/navigation/RootNavigator';
import { setupNotifications } from './src/notifications/notificationService';

function AppShell() {
  const { mode } = useTheme();
  const navRef = useRef<NavigationContainerRef<RootStackParamList>>(null);

  useEffect(() => {
    setupNotifications();

    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      if (!navRef.current?.isReady()) return;

      if (data?.kind === 'elderly_maintenance') {
        navRef.current.navigate('ElderlyMaintenance');
        return;
      }

      const reminderId = data?.reminderId;
      if (typeof reminderId === 'number') {
        navRef.current.navigate('Detail', { reminderId });
      }
    });

    return () => sub.remove();
  }, []);

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <RootNavigator ref={navRef} />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <KeptProvider>
            <ElderlyMaintenanceProvider>
              <AppShell />
            </ElderlyMaintenanceProvider>
          </KeptProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}