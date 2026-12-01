import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/constants';
import { WeatherData, WeatherVisual } from '../models/WeatherModel';

interface WeatherHeroProps {
  weather: WeatherData;
  visual: WeatherVisual;
  localTimeText: string;
  compact?: boolean;
}

/**
 * Center hero block showing city + country, local time, dynamic weather icon,
 * weather description, main temperature, and feels-like temperature.
 */
export function WeatherHero({
  weather,
  visual,
  localTimeText,
  compact = false,
}: WeatherHeroProps) {
  const locationLabel = weather.country
    ? `${weather.cityName}, ${weather.country}`
    : weather.cityName;

  const iconSize = compact ? 84 : 100;
  const tempFontSize = compact ? 52 : 60;

  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      <View style={styles.locationRow}>
        <Ionicons name="location" size={19} color={COLORS.cloudBlue} />
        <Text style={styles.cityText} numberOfLines={2}>
          {locationLabel}
        </Text>
      </View>

      <Text style={styles.localTime}>{localTimeText}</Text>

      <View
        style={[
          styles.iconContainer,
          { backgroundColor: visual.tintBackground },
          compact && styles.iconContainerCompact,
        ]}
      >
        <MaterialCommunityIcons
          name={visual.iconName}
          size={iconSize}
          color={visual.color}
        />
      </View>

      <Text style={styles.description}>{weather.description}</Text>

      <Text style={[styles.temperature, { fontSize: tempFontSize }]}>
        {weather.temp}°C
      </Text>

      <Text style={styles.feelsLike}>Feels like {weather.feelsLike}°C</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: 22,
    paddingBottom: 20,
  },
  containerCompact: {
    paddingTop: 14,
    paddingBottom: 14,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 16,
  },
  cityText: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  localTime: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  iconContainer: {
    marginTop: 20,
    marginBottom: 10,
    width: 132,
    height: 132,
    borderRadius: 66,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainerCompact: {
    marginTop: 14,
    marginBottom: 8,
    width: 112,
    height: 112,
    borderRadius: 56,
  },
  description: {
    fontSize: 17,
    fontWeight: '500',
    color: COLORS.textSecondary,
    textAlign: 'center',
    textTransform: 'lowercase',
  },
  temperature: {
    marginTop: 6,
    fontWeight: '800',
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
    letterSpacing: -1.5,
  },
  feelsLike: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
});
