import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, LAYOUT } from '../constants/constants';

interface SearchBarProps {
  value: string;
  isLoading: boolean;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  onClear: () => void;
}

/**
 * City search bar matching Lab 9's input field + blue Search button layout.
 */
export function SearchBar({
  value,
  isLoading,
  onChangeText,
  onSubmit,
  onClear,
}: SearchBarProps) {
  return (
    <View style={styles.row}>
      <View style={styles.inputWrapper}>
        <Ionicons
          name="search"
          size={18}
          color={COLORS.textMuted}
          style={styles.leadingIcon}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Enter city name (e.g., Hanoi)"
          placeholderTextColor={COLORS.textMuted}
          returnKeyType="search"
          autoCapitalize="words"
          autoCorrect={false}
          onSubmitEditing={onSubmit}
          accessibilityLabel="Enter city name"
          style={styles.input}
        />
        {value.length > 0 && (
          <Pressable
            onPress={onClear}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear city name"
            style={styles.clearButton}
          >
            <Ionicons
              name="close-circle"
              size={18}
              color={COLORS.textMuted}
            />
          </Pressable>
        )}
      </View>

      <Pressable
        onPress={onSubmit}
        disabled={isLoading}
        accessibilityRole="button"
        accessibilityLabel="Search city weather"
        style={({ pressed }) => [
          styles.searchButton,
          pressed && !isLoading && styles.searchButtonPressed,
          isLoading && styles.searchButtonDisabled,
        ]}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <>
            <Ionicons name="search" size={16} color="#FFFFFF" />
            <Text style={styles.searchButtonText}>Search</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputWrapper: {
    flex: 1,
    height: LAYOUT.inputHeight,
    backgroundColor: COLORS.surface,
    borderRadius: LAYOUT.inputRadius,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  leadingIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  clearButton: {
    marginLeft: 6,
  },
  searchButton: {
    height: LAYOUT.inputHeight,
    paddingHorizontal: 16,
    borderRadius: LAYOUT.inputRadius,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minWidth: 96,
  },
  searchButtonPressed: {
    backgroundColor: COLORS.primaryPressed,
  },
  searchButtonDisabled: {
    opacity: 0.75,
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
