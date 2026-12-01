export const COLORS = {
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF2F7',
  border: '#DCE3EE',
  hairline: '#E6ECF5',
  primary: '#2196F3',
  primaryPressed: '#1976D2',
  primaryTint: 'rgba(33, 150, 243, 0.12)',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  sunny: '#F59E0B',
  sunnyTint: 'rgba(245, 158, 11, 0.14)',
  cloudBlue: '#3B82F6',
  cloudTint: 'rgba(59, 130, 246, 0.12)',
  rainBlue: '#2563EB',
  rainTint: 'rgba(37, 99, 235, 0.12)',
  stormIndigo: '#4F46E5',
  stormTint: 'rgba(79, 70, 229, 0.12)',
  snowCyan: '#0EA5E9',
  snowTint: 'rgba(14, 165, 233, 0.12)',
  fogSlate: '#64748B',
  fogTint: 'rgba(100, 116, 139, 0.12)',
  nightIndigo: '#6366F1',
  nightTint: 'rgba(99, 102, 241, 0.12)',
  hotRed: '#EF4444',
  warningBg: '#FEF3C7',
  warningText: '#92400E',
  warningBorder: '#FDE68A',
  errorBg: '#FEE2E2',
  errorText: '#991B1B',
  errorBorder: '#FECACA',
} as const;

export const LAYOUT = {
  screenPadding: 18,
  cardBorderRadius: 16,
  inputHeight: 46,
  inputRadius: 10,
} as const;

export const API_CONFIG = {
  openWeatherBaseUrl: 'https://api.openweathermap.org/data/2.5/weather',
  openMeteoForecastUrl: 'https://api.open-meteo.com/v1/forecast',
  openMeteoGeocodingUrl: 'https://geocoding-api.open-meteo.com/v1/search',
  bigDataCloudReverseUrl:
    'https://api.bigdatacloud.net/data/reverse-geocode-client',
  defaultFallbackCity: 'Hanoi',
  requestTimeoutMs: 10000,
} as const;

export const QUICK_CITIES = [
  'Hanoi',
  'London',
  'Ho Chi Minh City',
  'Tokyo',
  'Da Nang',
  'New York',
] as const;
