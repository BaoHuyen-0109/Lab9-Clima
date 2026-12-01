import React, { ComponentProps } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, LAYOUT } from '../constants/constants';
import { WeatherData } from '../models/WeatherModel';

interface WeatherDetailsCardProps {
  weather: WeatherData;
}

interface MetricItem {
  key: string;
  label: string;
  value: string;
  iconName: ComponentProps<typeof MaterialCommunityIcons>['name'];
  iconColor: string;
}

/**
 * 2x2 white weather metrics card matching the Lab 9 screenshot:
 * Humidity, Wind Speed, Min Temp, and Max Temp.
 */
export function WeatherDetailsCard({ weather }: WeatherDetailsCardProps) {
  const rows: [MetricItem, MetricItem][] = [
    [
      {
        key: 'humidity',
        label: 'Humidity',
        value: `${weather.humidity}%`,
        iconName: 'water-outline',
        iconColor: COLORS.cloudBlue,
      },
      {
        key: 'wind',
        label: 'Wind Speed',
        value: `${weather.windSpeed} m/s`,
        iconName: 'weather-windy',
        iconColor: COLORS.cloudBlue,
      },
    ],
    [
      {
        key: 'min-temp',
        label: 'Min Temp',
        value: `${weather.tempMin}°C`,
        iconName: 'thermometer-low',
        iconColor: COLORS.cloudBlue,
      },
      {
        key: 'max-temp',
        label: 'Max Temp',
        value: `${weather.tempMax}°C`,
        iconName: 'thermometer-high',
        iconColor: COLORS.hotRed,
      },
    ],
  ];

  return (
    <View style={styles.card}>
      {rows.map((pair, rowIndex) => (
        <View
          key={pair[0].key}
          style={[styles.row, rowIndex > 0 && styles.rowSpacing]}
        >
          {pair.map((item) => (
            <View key={item.key} style={styles.cell}>
              <View style={styles.iconBox}>
                <MaterialCommunityIcons
                  name={item.iconName}
                  size={25}
                  color={item.iconColor}
                />
              </View>
              <View style={styles.cellText}>
                <Text style={styles.label}>{item.label}</Text>
                <Text style={styles.value}>{item.value}</Text>
              </View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: LAYOUT.cardBorderRadius,
    paddingVertical: 18,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: 'rgba(220, 227, 238, 0.7)',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.06,
        shadowRadius: 14,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowSpacing: {
    marginTop: 20,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  value: {
    marginTop: 2,
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
});
