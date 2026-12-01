import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiKeyModal } from '../components/ApiKeyModal';
import { AppHeader } from '../components/AppHeader';
import { SearchBar } from '../components/SearchBar';
import { WeatherDetailsCard } from '../components/WeatherDetailsCard';
import { WeatherHero } from '../components/WeatherHero';
import { API_CONFIG, COLORS, LAYOUT } from '../constants/constants';
import {
  LocationWeatherResult,
  WeatherData,
  WeatherModel,
} from '../models/WeatherModel';

type QueryMode =
  | { type: 'gps' }
  | { type: 'city'; cityName: string };

/**
 * Main Lab 9 Clima screen:
 * - Auto-fetches weather for the user's GPS location on mount (with fallback to Hanoi).
 * - Supports searching weather by city name.
 * - Dynamically updates weather icon, temperature, local time, and 2x2 metrics card.
 */
export function WeatherScreen() {
  const weatherModel = useMemo(() => new WeatherModel(), []);
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const isCompactHeight = windowHeight < 700;

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [searchText, setSearchText] = useState<string>('');
  const [customApiKey, setCustomApiKey] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLocating, setIsLocating] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [locationWarning, setLocationWarning] = useState<string | null>(null);
  const [permissionCanAskAgain, setPermissionCanAskAgain] =
    useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [settingsSession, setSettingsSession] = useState<number>(0);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const activeQueryRef = useRef<QueryMode>({ type: 'gps' });
  const requestIdRef = useRef<number>(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(intervalId);
  }, []);

  const triggerHaptic = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
  }, []);

  const applyGpsResult = useCallback(
    (requestId: number, result: LocationWeatherResult) => {
      if (requestId !== requestIdRef.current) {
        return;
      }
      setWeather(result.weather);
      setLocationWarning(result.locationWarning ?? null);
      setPermissionCanAskAgain(result.permissionCanAskAgain ?? true);
      setErrorMsg(null);
      setNowMs(Date.now());
    },
    []
  );

  const applyCityResult = useCallback(
    (requestId: number, cityWeather: WeatherData) => {
      if (requestId !== requestIdRef.current) {
        return;
      }
      setWeather(cityWeather);
      setLocationWarning(null);
      setErrorMsg(null);
      setNowMs(Date.now());
    },
    []
  );

  const applyQueryError = useCallback((requestId: number, error: unknown) => {
    if (requestId !== requestIdRef.current) {
      return;
    }
    setErrorMsg(
      error instanceof Error ? error.message : 'Failed to load weather data.'
    );
  }, []);

  const finishQuery = useCallback((requestId: number) => {
    if (requestId === requestIdRef.current) {
      setIsLoading(false);
      setIsRefreshing(false);
      setIsLocating(false);
    }
  }, []);

  const executeWeatherQuery = useCallback(
    (
      mode: QueryMode,
      options: {
        apiKeyOverride?: string;
        isRefresh?: boolean;
        fromGpsAction?: boolean;
      } = {}
    ) => {
      const requestId = ++requestIdRef.current;
      const effectiveKey =
        options.apiKeyOverride !== undefined
          ? options.apiKeyOverride
          : customApiKey;

      activeQueryRef.current = mode;
      setErrorMsg(null);
      if (options.isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      if (options.fromGpsAction) {
        setIsLocating(true);
      }

      const promise =
        mode.type === 'gps'
          ? weatherModel
              .getLocationWeather(effectiveKey)
              .then((res) => applyGpsResult(requestId, res))
          : weatherModel
              .getCityWeather(mode.cityName, effectiveKey)
              .then((res) => applyCityResult(requestId, res));

      promise
        .catch((error: unknown) => applyQueryError(requestId, error))
        .finally(() => finishQuery(requestId));
    },
    [
      applyCityResult,
      applyGpsResult,
      applyQueryError,
      customApiKey,
      finishQuery,
      weatherModel,
    ]
  );

  useEffect(() => {
    const requestId = ++requestIdRef.current;
    weatherModel
      .getLocationWeather('')
      .then((res) => applyGpsResult(requestId, res))
      .catch((error: unknown) => applyQueryError(requestId, error))
      .finally(() => finishQuery(requestId));

    return () => {
      requestIdRef.current += 1;
    };
  }, [applyGpsResult, applyQueryError, finishQuery, weatherModel]);

  const handleSearchCity = useCallback(
    (overrideCity?: string) => {
      const query = (overrideCity ?? searchText).trim();
      if (query.length === 0) {
        setErrorMsg('Please enter a city name (e.g., Hanoi or London).');
        return;
      }
      Keyboard.dismiss();
      triggerHaptic();
      if (overrideCity !== undefined) {
        setSearchText(overrideCity);
      }
      executeWeatherQuery({ type: 'city', cityName: query });
    },
    [executeWeatherQuery, searchText, triggerHaptic]
  );

  const handleUseCurrentLocation = useCallback(() => {
    Keyboard.dismiss();
    triggerHaptic();
    executeWeatherQuery({ type: 'gps' }, { fromGpsAction: true });
  }, [executeWeatherQuery, triggerHaptic]);

  const handleRefresh = useCallback(() => {
    executeWeatherQuery(activeQueryRef.current, { isRefresh: true });
  }, [executeWeatherQuery]);

  const handleSaveApiKey = useCallback(
    (nextKey: string) => {
      setCustomApiKey(nextKey);
      executeWeatherQuery(activeQueryRef.current, { apiKeyOverride: nextKey });
    },
    [executeWeatherQuery]
  );

  const hasCustomKey =
    weatherModel.resolveEffectiveApiKey(customApiKey).length > 0;

  const visual = weather
    ? weatherModel.getWeatherIcon(weather.conditionId, weather.isDay)
    : null;
  const localTimeText = weather
    ? weatherModel.formatCityLocalTime(weather.timezoneOffsetSeconds, nowMs)
    : '';

  return (
    <View style={styles.screen}>
      <AppHeader
        title="Weather App"
        isLocating={isLocating}
        hasCustomApiKey={hasCustomKey}
        onPressLocation={handleUseCurrentLocation}
        onPressSettings={() => {
          setSettingsSession((prev) => prev + 1);
          setIsSettingsOpen(true);
        }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 16 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        <SearchBar
          value={searchText}
          isLoading={isLoading && !isRefreshing}
          onChangeText={(text) => {
            setSearchText(text);
            if (errorMsg) {
              setErrorMsg(null);
            }
          }}
          onSubmit={() => handleSearchCity()}
          onClear={() => {
            setSearchText('');
            setErrorMsg(null);
          }}
        />

        {locationWarning && (
          <View style={styles.warningBanner}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color={COLORS.warningText}
            />
            <Text style={styles.warningText}>{locationWarning}</Text>
            <Pressable
              onPress={
                permissionCanAskAgain
                  ? handleUseCurrentLocation
                  : () => Linking.openSettings().catch(() => {})
              }
              hitSlop={6}
            >
              <Text style={styles.warningAction}>
                {permissionCanAskAgain ? 'Retry' : 'Settings'}
              </Text>
            </Pressable>
          </View>
        )}

        {errorMsg && weather && (
          <View style={styles.errorBanner}>
            <Ionicons
              name="alert-circle-outline"
              size={18}
              color={COLORS.errorText}
            />
            <Text style={styles.errorBannerText}>{errorMsg}</Text>
            <Pressable onPress={() => setErrorMsg(null)} hitSlop={8}>
              <Ionicons name="close" size={18} color={COLORS.errorText} />
            </Pressable>
          </View>
        )}

        {!weather && isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingTitle}>Fetching current weather...</Text>
            <Text style={styles.loadingSubtitle}>
              Checking GPS location and live forecast
            </Text>
          </View>
        ) : !weather && errorMsg ? (
          <View style={styles.errorCard}>
            <Ionicons
              name="cloud-offline-outline"
              size={48}
              color={COLORS.errorText}
            />
            <Text style={styles.errorCardTitle}>Unable to load weather</Text>
            <Text style={styles.errorCardBody}>{errorMsg}</Text>
            <View style={styles.errorActions}>
              <Pressable
                onPress={handleUseCurrentLocation}
                style={({ pressed }) => [
                  styles.retryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.retryButtonText}>Retry GPS</Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  handleSearchCity(API_CONFIG.defaultFallbackCity)
                }
                style={({ pressed }) => [
                  styles.fallbackButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.fallbackButtonText}>
                  Load {API_CONFIG.defaultFallbackCity}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : weather && visual ? (
          <>
            <WeatherHero
              weather={weather}
              visual={visual}
              localTimeText={localTimeText}
              compact={isCompactHeight}
            />

            <WeatherDetailsCard weather={weather} />

            <View style={styles.footerInfo}>
              <Text style={styles.adviceText}>
                {weatherModel.getWeatherMessage(weather.temp)}
              </Text>
              <Text style={styles.sourceText}>
                {weather.source === 'openweathermap'
                  ? 'Data: OpenWeatherMap'
                  : 'Data: Open-Meteo Live'}{' '}
                • Pull down to refresh
              </Text>
            </View>
          </>
        ) : null}
      </ScrollView>

      <ApiKeyModal
        key={settingsSession}
        visible={isSettingsOpen}
        currentApiKey={customApiKey}
        activeSource={weather?.source ?? (hasCustomKey ? 'openweathermap' : 'open-meteo')}
        onClose={() => setIsSettingsOpen(false)}
        onSaveApiKey={handleSaveApiKey}
        onSelectQuickCity={(city) => handleSearchCity(city)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: LAYOUT.screenPadding,
    paddingTop: 14,
  },
  warningBanner: {
    marginTop: 12,
    backgroundColor: COLORS.warningBg,
    borderColor: COLORS.warningBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.warningText,
    lineHeight: 17,
  },
  warningAction: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.warningText,
    textDecorationLine: 'underline',
  },
  errorBanner: {
    marginTop: 12,
    backgroundColor: COLORS.errorBg,
    borderColor: COLORS.errorBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.errorText,
    lineHeight: 18,
  },
  centerState: {
    flex: 1,
    minHeight: 320,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingTitle: {
    marginTop: 6,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  loadingSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  errorCard: {
    marginTop: 40,
    backgroundColor: COLORS.surface,
    borderRadius: LAYOUT.cardBorderRadius,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  errorCardTitle: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  errorCardBody: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  errorActions: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 10,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  fallbackButton: {
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  fallbackButtonText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    fontSize: 14,
  },
  pressed: {
    opacity: 0.78,
  },
  footerInfo: {
    marginTop: 18,
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
  },
  adviceText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  sourceText: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
