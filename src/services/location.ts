import { Platform } from 'react-native';
import * as Location from 'expo-location';
import { API_CONFIG } from '../constants/constants';
import { NetworkHelper } from './networking';

export type LocationErrorCode =
  | 'SERVICES_DISABLED'
  | 'PERMISSION_DENIED'
  | 'POSITION_UNAVAILABLE';

export class LocationError extends Error {
  readonly code: LocationErrorCode;
  readonly canAskAgain: boolean;

  constructor(
    code: LocationErrorCode,
    message: string,
    canAskAgain: boolean = true
  ) {
    super(message);
    this.name = 'LocationError';
    this.code = code;
    this.canAskAgain = canAskAgain;
  }
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface ResolvedPlace {
  city: string;
  countryCode: string;
}

type BigDataCloudResponse = {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryCode?: string;
};

const GPS_TIMEOUT_MS = 9000;

/**
 * Location service analogous to Clima's `location.dart`.
 * Wraps `expo-location` permissions, GPS retrieval, and reverse geocoding.
 */
export class LocationService {
  async getCurrentLocation(): Promise<Coordinates> {
    if (Platform.OS !== 'web') {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        throw new LocationError(
          'SERVICES_DISABLED',
          'Location services are turned off on this device.'
        );
      }
    }

    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      throw new LocationError(
        'PERMISSION_DENIED',
        'Location permission was denied.',
        permission.canAskAgain
      );
    }

    try {
      const current = await withTimeout(
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        GPS_TIMEOUT_MS
      );
      return {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };
    } catch {
      const lastKnown = await Location.getLastKnownPositionAsync({
        maxAge: 600_000,
      }).catch(() => null);

      if (lastKnown) {
        return {
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
        };
      }

      throw new LocationError(
        'POSITION_UNAVAILABLE',
        'Could not obtain current GPS coordinates.'
      );
    }
  }

  async resolvePlaceName(
    latitude: number,
    longitude: number
  ): Promise<ResolvedPlace> {
    if (Platform.OS !== 'web') {
      try {
        const placemarks = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });
        const first = placemarks[0];
        if (first) {
          const city =
            first.city ??
            first.subregion ??
            first.region ??
            first.name ??
            '';
          if (city.trim().length > 0) {
            return {
              city: city.trim(),
              countryCode: first.isoCountryCode?.trim() ?? '',
            };
          }
        }
      } catch {
        // Fall through to HTTP reverse-geocode fallback.
      }
    }

    try {
      const url =
        `${API_CONFIG.bigDataCloudReverseUrl}` +
        `?latitude=${encodeURIComponent(String(latitude))}` +
        `&longitude=${encodeURIComponent(String(longitude))}` +
        `&localityLanguage=en`;
      const data = await new NetworkHelper(url).getData<BigDataCloudResponse>(
        5000
      );
      const city =
        data.city ||
        data.locality ||
        data.principalSubdivision ||
        'Current Location';
      return {
        city: city.trim() || 'Current Location',
        countryCode: data.countryCode?.trim() ?? '',
      };
    } catch {
      return {
        city: 'Current Location',
        countryCode: '',
      };
    }
  }
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('GPS lookup timed out'));
    }, timeoutMs);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}
