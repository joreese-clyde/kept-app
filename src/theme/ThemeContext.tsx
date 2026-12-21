import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { DARK_COLORS, LIGHT_COLORS, KeptColors } from './colors';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = '@kept_theme_mode';
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

interface RevealOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  mode: ThemeMode;
  colors: KeptColors;
  toggleTheme: (origin?: RevealOrigin) => void;
  setThemeMode: (next: ThemeMode, origin?: RevealOrigin) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');
  const [revealColor, setRevealColor] = useState<string>(DARK_COLORS.background);
  const [revealActive, setRevealActive] = useState(false);

  const cx = useSharedValue(SCREEN_W - 36);
  const cy = useSharedValue(56);
  const radius = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark') {
          setMode(saved);
        }
      })
      .catch(() => {});
  }, []);

  const finishReveal = useCallback((target: ThemeMode) => {
    setMode(target);
    AsyncStorage.setItem(THEME_STORAGE_KEY, target).catch(() => {});
    opacity.value = withTiming(0, { duration: 160 }, () => {
      radius.value = 0;
      runOnJS(setRevealActive)(false);
    });
  }, [opacity, radius]);

  const setThemeMode = useCallback(
    (next: ThemeMode, origin?: RevealOrigin) => {
      if (next === mode) return;
      const originX = origin?.x ?? SCREEN_W - 36;
      const originY = origin?.y ?? 56;
      const maxDistX = Math.max(originX, SCREEN_W - originX);
      const maxDistY = Math.max(originY, SCREEN_H - originY);
      const maxRadius = Math.hypot(maxDistX, maxDistY) + 40;

      cx.value = originX;
      cy.value = originY;
      radius.value = 16;
      opacity.value = 1;
      setRevealColor(next === 'dark' ? DARK_COLORS.background : LIGHT_COLORS.background);
      setRevealActive(true);

      radius.value = withTiming(
        maxRadius,
        { duration: 380, easing: Easing.out(Easing.cubic) },
        (finished) => {
          if (finished) {
            runOnJS(finishReveal)(next);
          }
        }
      );
    },
    [mode, cx, cy, radius, opacity, finishReveal]
  );

  const toggleTheme = useCallback(
    (origin?: RevealOrigin) => {
      setThemeMode(mode === 'light' ? 'dark' : 'light', origin);
    },
    [mode, setThemeMode]
  );

  const circleStyle = useAnimatedStyle(() => {
    const r = radius.value;
    return {
      position: 'absolute',
      width: r * 2,
      height: r * 2,
      borderRadius: r,
      left: cx.value - r,
      top: cy.value - r,
      opacity: opacity.value,
      backgroundColor: revealColor,
    };
  });

  const colors = mode === 'dark' ? DARK_COLORS : LIGHT_COLORS;

  return (
    <ThemeContext.Provider value={{ mode, colors, toggleTheme, setThemeMode }}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {children}
        {revealActive && (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Animated.View style={circleStyle} />
          </View>
        )}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
