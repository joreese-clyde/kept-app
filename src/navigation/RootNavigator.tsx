// src/navigation/RootNavigator.tsx
import React, { forwardRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  NavigationContainer,
  NavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { HomeScreen } from '../screens/HomeScreen';
import { ScheduleScreen } from '../screens/ScheduleScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { AddEditReminderScreen } from '../screens/AddEditReminderScreen';
import { ReminderDetailScreen } from '../screens/ReminderDetailScreen';
import { GreetingsSettingsScreen } from '../screens/GreetingsSettingsScreen';
import { PrivacyPolicyScreen } from '../screens/PrivacyPolicyScreen';
import { TermsScreen } from '../screens/TermsScreen';
import { MaintenanceScreen } from '../screens/MaintenanceScreen';
import { ElderlyMaintenanceScreen } from '../screens/ElderlyMaintenanceScreen';
import { BottomNavBar, TabKey } from '../components/BottomNavBar';

export type RootStackParamList = {
  MainTabs: undefined;
  AddEdit: { reminderId?: number } | undefined;
  Detail: { reminderId: number };
  Greetings: undefined;
  Privacy: undefined;
  Terms: undefined;
  VaultMaintenance: undefined;
  ElderlyMaintenance: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function MainTabsContainer({ navigation }: { navigation: any }) {
  const [activeTab, setActiveTab] = useState<TabKey>('Home');

  return (
    <View style={styles.flex}>
      <View style={styles.flex}>
        {activeTab === 'Home' && (
          <HomeScreen
            onOpenDetail={(id) => navigation.navigate('Detail', { reminderId: id })}
          />
        )}
        {activeTab === 'Schedule' && (
          <ScheduleScreen
            onOpenDetail={(id) => navigation.navigate('Detail', { reminderId: id })}
          />
        )}
        {activeTab === 'Maintenance' && (
          <ElderlyMaintenanceScreen onBack={() => setActiveTab('Home')} />
        )}
        {activeTab === 'Settings' && (
          <SettingsScreen
            onOpenGreetings={() => navigation.navigate('Greetings')}
            onOpenMaintenance={() => navigation.navigate('VaultMaintenance')}
            onOpenElderlyMaintenance={() => navigation.navigate('ElderlyMaintenance')}
            onOpenPrivacy={() => navigation.navigate('Privacy')}
            onOpenTerms={() => navigation.navigate('Terms')}
          />
        )}
      </View>
      <BottomNavBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onAddPress={() => navigation.navigate('AddEdit')}
      />
    </View>
  );
}

export const RootNavigator = forwardRef<NavigationContainerRef<RootStackParamList>>(
  (_, ref) => {
    return (
      <NavigationContainer ref={ref}>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="MainTabs" component={MainTabsContainer} />
          <Stack.Screen name="AddEdit">
            {({ route, navigation }) => (
              <AddEditReminderScreen
                reminderId={route.params?.reminderId}
                onBack={() => navigation.goBack()}
                onSaved={(id) => navigation.replace('Detail', { reminderId: id })}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name="Detail">
            {({ route, navigation }) => (
              <ReminderDetailScreen
                reminderId={route.params.reminderId}
                onBack={() => navigation.goBack()}
                onEdit={(id) => navigation.navigate('AddEdit', { reminderId: id })}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name="Greetings">
            {({ navigation }) => (
              <GreetingsSettingsScreen onBack={() => navigation.goBack()} />
            )}
          </Stack.Screen>
          <Stack.Screen name="VaultMaintenance">
            {({ navigation }) => (
              <MaintenanceScreen onBack={() => navigation.goBack()} />
            )}
          </Stack.Screen>
          <Stack.Screen name="ElderlyMaintenance">
            {({ navigation }) => (
              <ElderlyMaintenanceScreen onBack={() => navigation.goBack()} />
            )}
          </Stack.Screen>
          <Stack.Screen name="Privacy">
            {({ navigation }) => (
              <PrivacyPolicyScreen onBack={() => navigation.goBack()} />
            )}
          </Stack.Screen>
          <Stack.Screen name="Terms">
            {({ navigation }) => <TermsScreen onBack={() => navigation.goBack()} />}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    );
  }
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
});