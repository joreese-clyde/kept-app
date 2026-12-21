import { TextStyle } from 'react-native';

export const TYPOGRAPHY: Record<'screenTitle' | 'cardTitle' | 'body' | 'chip', TextStyle> = {
  screenTitle: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  body: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
  chip: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
};
