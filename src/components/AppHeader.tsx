import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/constants';

interface AppHeaderProps {
  title: string;
  isLocating: boolean;
  hasCustomApiKey: boolean;
  onPressLocation: () => void;
  onPressSettings: () => void;
}

/**
 * Top navigation header with iPhone safe-area padding, API settings button,
 * centered title, and GPS current-location button.
 */
export function AppHeader({
  title,
  isLocating,
  hasCustomApiKey,
  onPressLocation,
  onPressSettings,
}: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top, Platform.OS === 'android' ? 12 : 8);

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <View style={styles.bar}>
        <Pressable
          onPress={onPressSettings}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="API key and quick cities settings"
          style={({ pressed }) => [
            styles.iconButton,
            hasCustomApiKey && styles.iconButtonActive,
            pressed && styles.iconButtonPressed,
          ]}
        >
          <Ionicons
            name="key-outline"
            size={20}
            color={hasCustomApiKey ? COLORS.primary : COLORS.textSecondary}
          />
        </Pressable>

        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        <Pressable
          onPress={onPressLocation}
          disabled={isLocating}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Use current GPS location"
          style={({ pressed }) => [
            styles.iconButton,
            styles.gpsButton,
            pressed && !isLocating && styles.iconButtonPressed,
          ]}
        >
          {isLocating ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Ionicons name="locate" size={21} color={COLORS.primary} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  bar: {
    height: 52,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceMuted,
  },
  iconButtonActive: {
    backgroundColor: COLORS.primaryTint,
  },
  gpsButton: {
    backgroundColor: COLORS.primaryTint,
  },
  iconButtonPressed: {
    opacity: 0.72,
  },
});
