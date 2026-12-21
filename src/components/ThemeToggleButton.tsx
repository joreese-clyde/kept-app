import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Moon, Sun } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';

export function ThemeToggleButton() {
  const { mode, colors, toggleTheme } = useTheme();
  const ref = useRef<View>(null);

  const handlePress = () => {
    if (ref.current) {
      ref.current.measureInWindow((x, y, width, height) => {
        toggleTheme({ x: x + width / 2, y: y + height / 2 });
      });
    } else {
      toggleTheme();
    }
  };

  return (
    <View ref={ref} collapsable={false}>
      <TouchableOpacity
        accessibilityLabel="Toggle light or dark theme"
        accessibilityRole="button"
        onPress={handlePress}
        style={[
          styles.button,
          {
            backgroundColor: colors.secondarySurface,
            borderColor: colors.divider,
          },
        ]}
      >
        {mode === 'dark' ? (
          <Sun size={20} color={colors.textPrimary} />
        ) : (
          <Moon size={20} color={colors.textPrimary} />
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
