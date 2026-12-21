// src/components/BottomNavBar.tsx
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Calendar, HeartPulse, Home, Plus, Settings } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { TYPOGRAPHY } from '../theme/typography';

export type TabKey = 'Home' | 'Schedule' | 'Maintenance' | 'Settings';

interface Props {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  onAddPress: () => void;
}

export function BottomNavBar({ activeTab, onSelectTab, onAddPress }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const renderTab = (tab: TabKey, label: string, Icon: typeof Home) => {
    const isActive = activeTab === tab;
    const tint = isActive ? colors.primaryAction : colors.textSecondary;
    return (
      <TouchableOpacity
        key={tab}
        onPress={() => onSelectTab(tab)}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={styles.tabItem}
      >
        <Icon size={21} color={tint} />
        <Text style={[TYPOGRAPHY.chip, { color: tint }]} numberOfLines={1}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.divider,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      {renderTab('Home', 'Home', Home)}
      {renderTab('Schedule', 'Schedule', Calendar)}
      {renderTab('Maintenance', 'Care', HeartPulse)}
      {renderTab('Settings', 'Settings', Settings)}
      <TouchableOpacity
        onPress={onAddPress}
        accessibilityRole="button"
        accessibilityLabel="Add new reminder"
        style={[styles.fab, { backgroundColor: colors.primaryAction }]}
      >
        <Plus size={24} color={colors.primaryActionText} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingHorizontal: 10,
    borderTopWidth: 1,
  },
  tabItem: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  fab: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
});