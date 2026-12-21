export interface KeptColors {
  background: string;
  surface: string;
  divider: string;
  secondarySurface: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primaryAction: string;
  primaryActionText: string;
  secondaryAccent: string;
  secondaryAccentText: string;
  doneFill: string;
  doneText: string;
  urgentText: string;
  urgentFill: string;
  brandDeep: string;
  brandMedium: string;
  brandMint: string;
}

export const LIGHT_COLORS: KeptColors = {
  background: '#E4E6E5',
  surface: '#EEEEEE',
  divider: '#D0D6D3',
  secondarySurface: '#DFE5E2',
  textPrimary: '#12211D',
  textSecondary: '#4A5B56',
  textMuted: '#788883',
  primaryAction: '#1F6F5F',
  primaryActionText: '#EEEEEE',
  secondaryAccent: '#2FA084',
  secondaryAccentText: '#EEEEEE',
  doneFill: '#6FCF97',
  doneText: '#12211D',
  urgentText: '#C83E35',
  urgentFill: '#F5E6E4',
  brandDeep: '#1F6F5F',
  brandMedium: '#2FA084',
  brandMint: '#6FCF97',
};

export const DARK_COLORS: KeptColors = {
  background: '#0E1714',
  surface: '#16231F',
  divider: '#253832',
  secondarySurface: '#1E302A',
  textPrimary: '#EEEEEE',
  textSecondary: '#9CB2AB',
  textMuted: '#647A73',
  primaryAction: '#2FA084',
  primaryActionText: '#0E1714',
  secondaryAccent: '#6FCF97',
  secondaryAccentText: '#0E1714',
  doneFill: '#1F6F5F',
  doneText: '#EEEEEE',
  urgentText: '#F07167',
  urgentFill: '#331D1B',
  brandDeep: '#1F6F5F',
  brandMedium: '#2FA084',
  brandMint: '#6FCF97',
};
