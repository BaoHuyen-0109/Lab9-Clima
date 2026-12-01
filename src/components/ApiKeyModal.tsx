import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, QUICK_CITIES } from '../constants/constants';
import { WeatherSource } from '../models/WeatherModel';

interface ApiKeyModalProps {
  visible: boolean;
  currentApiKey: string;
  activeSource: WeatherSource;
  onClose: () => void;
  onSaveApiKey: (key: string) => void;
  onSelectQuickCity: (city: string) => void;
}

/**
 * Optional configuration modal allowing the user to paste an OpenWeatherMap
 * API key or test quick cities while keeping free Open-Meteo mode built in.
 */
export function ApiKeyModal({
  visible,
  currentApiKey,
  activeSource,
  onClose,
  onSaveApiKey,
  onSelectQuickCity,
}: ApiKeyModalProps) {
  const [draftKey, setDraftKey] = useState(currentApiKey);

  const handleSave = () => {
    onSaveApiKey(draftKey.trim());
    onClose();
  };

  const handleClearKey = () => {
    setDraftKey('');
    onSaveApiKey('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Weather API & Quick Cities</Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close settings"
            >
              <Ionicons name="close" size={22} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.badgeRow}>
              <Text style={styles.badgeLabel}>Active source:</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {activeSource === 'openweathermap'
                    ? 'OpenWeatherMap API'
                    : 'Open-Meteo Live (No Key Needed)'}
                </Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Quick Test Cities</Text>
            <View style={styles.chipsWrap}>
              {QUICK_CITIES.map((city) => (
                <Pressable
                  key={city}
                  onPress={() => {
                    onSelectQuickCity(city);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.chip,
                    pressed && styles.chipPressed,
                  ]}
                >
                  <Text style={styles.chipText}>{city}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionTitle}>
              OpenWeatherMap API Key (Optional)
            </Text>
            <Text style={styles.helperText}>
              Leave empty to use free live Open-Meteo weather data automatically,
              or paste your OpenWeatherMap API key to query OpenWeatherMap
              directly.
            </Text>

            <TextInput
              value={draftKey}
              onChangeText={setDraftKey}
              placeholder="Paste OpenWeatherMap API key..."
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.keyInput}
            />

            <View style={styles.actionsRow}>
              <Pressable
                onPress={handleClearKey}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.secondaryButtonText}>Use Free Mode</Text>
              </Pressable>

              <Pressable
                onPress={handleSave}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>Save Key</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 20,
    maxHeight: '80%',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.16,
        shadowRadius: 24,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  badgeLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  badge: {
    backgroundColor: COLORS.primaryTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primaryPressed,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  chip: {
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipPressed: {
    backgroundColor: COLORS.primaryTint,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  helperText: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  keyInput: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryButton: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  primaryButton: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  buttonPressed: {
    opacity: 0.78,
  },
});
