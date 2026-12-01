import { ComponentProps } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { API_CONFIG, COLORS } from '../constants/constants';
import { LocationError, LocationService } from '../services/location';
import { NetworkError, NetworkHelper } from '../services/networking';

export type WeatherSource = 'openweathermap' | 'open-meteo';

export interface WeatherData {
  cityName: string;
  country: string;
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  description: string;
  conditionId: number;
  isDay: boolean;
  timezoneOffsetSeconds: number;
  latitude: number;
  longitude: number;
  source: WeatherSource;
  fetchedAt: number;
}

export interface LocationWeatherResult {
  weather: WeatherData;
  locationWarning?: string;
  permissionCanAskAgain?: boolean;
}

export interface WeatherVisual {
  iconName: ComponentProps<typeof MaterialCommunityIcons>['name'];
  color: string;
  tintBackground: string;
}

type OpenWeatherResponse = {
  coord?: { lat?: number; lon?: number };
  weather?: {
    id?: number;
    description?: string;
    icon?: string;
  }[];
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  wind?: { speed?: number };
  sys?: { country?: string };
  timezone?: number;
  name?: string;
};

type OpenMeteoGeocodingResponse = {
  results?: {
    name: string;
    latitude: number;
    longitude: number;
    country_code?: string;
  }[];
};

type OpenMeteoForecastResponse = {
  latitude: number;
  longitude: number;
  utc_offset_seconds?: number;
  current?: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily?: {
    temperature_2m_min?: number[];
    temperature_2m_max?: number[];
  };
};

const ENV_OPENWEATHER_KEY =
  process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY?.trim() ?? '';

/**
 * Weather model analogous to Clima's `weather_model.dart`.
 * Supports OpenWeatherMap API directly when an API key is provided,
 * and seamlessly uses Open-Meteo live data when no key is configured.
 */
export class WeatherModel {
  private readonly locationService = new LocationService();

  resolveEffectiveApiKey(customApiKey?: string): string {
    const trimmedCustom = customApiKey?.trim() ?? '';
    return trimmedCustom.length > 0 ? trimmedCustom : ENV_OPENWEATHER_KEY;
  }

  async getLocationWeather(
    customApiKey?: string
  ): Promise<LocationWeatherResult> {
    const apiKey = this.resolveEffectiveApiKey(customApiKey);

    try {
      const coords = await this.locationService.getCurrentLocation();
      const weather = await this.getCoordsWeather(
        coords.latitude,
        coords.longitude,
        apiKey
      );
      return { weather };
    } catch (error) {
      if (error instanceof LocationError) {
        const fallbackWeather = await this.getCityWeather(
          API_CONFIG.defaultFallbackCity,
          apiKey
        );
        const warning =
          error.code === 'SERVICES_DISABLED'
            ? `Device location is turned off — showing ${API_CONFIG.defaultFallbackCity}.`
            : error.code === 'PERMISSION_DENIED'
              ? `Location access denied — showing ${API_CONFIG.defaultFallbackCity}.`
              : `GPS unavailable right now — showing ${API_CONFIG.defaultFallbackCity}.`;

        return {
          weather: fallbackWeather,
          locationWarning: warning,
          permissionCanAskAgain: error.canAskAgain,
        };
      }
      throw error;
    }
  }

  async getCoordsWeather(
    latitude: number,
    longitude: number,
    customApiKey?: string
  ): Promise<WeatherData> {
    const apiKey = this.resolveEffectiveApiKey(customApiKey);
    if (apiKey.length > 0) {
      const url =
        `${API_CONFIG.openWeatherBaseUrl}` +
        `?lat=${encodeURIComponent(String(latitude))}` +
        `&lon=${encodeURIComponent(String(longitude))}` +
        `&appid=${encodeURIComponent(apiKey)}` +
        `&units=metric`;
      return this.fetchOpenWeather(url);
    }

    const [forecast, place] = await Promise.all([
      this.fetchOpenMeteoForecast(latitude, longitude),
      this.locationService.resolvePlaceName(latitude, longitude),
    ]);

    return this.mapOpenMeteoToWeatherData(
      forecast,
      place.city,
      place.countryCode
    );
  }

  async getCityWeather(
    cityName: string,
    customApiKey?: string
  ): Promise<WeatherData> {
    const trimmedCity = cityName.trim();
    if (trimmedCity.length === 0) {
      throw new Error('Please enter a city name to search.');
    }

    const apiKey = this.resolveEffectiveApiKey(customApiKey);
    if (apiKey.length > 0) {
      const url =
        `${API_CONFIG.openWeatherBaseUrl}` +
        `?q=${encodeURIComponent(trimmedCity)}` +
        `&appid=${encodeURIComponent(apiKey)}` +
        `&units=metric`;
      return this.fetchOpenWeather(url);
    }

    const geoUrl =
      `${API_CONFIG.openMeteoGeocodingUrl}` +
      `?name=${encodeURIComponent(trimmedCity)}` +
      `&count=1&language=en&format=json`;
    const geo = await new NetworkHelper(geoUrl).getData<OpenMeteoGeocodingResponse>();
    const match = geo.results?.[0];
    if (!match) {
      throw new Error(
        `City "${trimmedCity}" was not found. Please check the spelling and try again.`
      );
    }

    const forecast = await this.fetchOpenMeteoForecast(
      match.latitude,
      match.longitude
    );
    return this.mapOpenMeteoToWeatherData(
      forecast,
      match.name,
      match.country_code ?? ''
    );
  }

  getWeatherIcon(conditionId: number, isDay: boolean = true): WeatherVisual {
    if (conditionId >= 200 && conditionId < 300) {
      return {
        iconName: 'weather-lightning-rainy',
        color: COLORS.stormIndigo,
        tintBackground: COLORS.stormTint,
      };
    }
    if (conditionId >= 300 && conditionId < 400) {
      return {
        iconName: 'weather-rainy',
        color: COLORS.rainBlue,
        tintBackground: COLORS.rainTint,
      };
    }
    if (conditionId >= 500 && conditionId < 600) {
      return {
        iconName: conditionId >= 502 ? 'weather-pouring' : 'weather-rainy',
        color: COLORS.rainBlue,
        tintBackground: COLORS.rainTint,
      };
    }
    if (conditionId >= 600 && conditionId < 700) {
      return {
        iconName: 'weather-snowy',
        color: COLORS.snowCyan,
        tintBackground: COLORS.snowTint,
      };
    }
    if (conditionId >= 700 && conditionId < 800) {
      return {
        iconName: 'weather-fog',
        color: COLORS.fogSlate,
        tintBackground: COLORS.fogTint,
      };
    }
    if (conditionId === 800) {
      return isDay
        ? {
            iconName: 'weather-sunny',
            color: COLORS.sunny,
            tintBackground: COLORS.sunnyTint,
          }
        : {
            iconName: 'weather-night',
            color: COLORS.nightIndigo,
            tintBackground: COLORS.nightTint,
          };
    }
    if (conditionId === 801 || conditionId === 802) {
      return {
        iconName: isDay ? 'weather-partly-cloudy' : 'weather-night-partly-cloudy',
        color: COLORS.cloudBlue,
        tintBackground: COLORS.cloudTint,
      };
    }
    return {
      iconName: 'weather-cloudy',
      color: COLORS.cloudBlue,
      tintBackground: COLORS.cloudTint,
    };
  }

  getWeatherMessage(tempCelsius: number): string {
    if (tempCelsius > 28) {
      return 'Warm weather — stay hydrated and wear light clothes.';
    }
    if (tempCelsius >= 20) {
      return 'Comfortable temperature — great weather to go out.';
    }
    if (tempCelsius >= 12) {
      return 'Cool breeze — consider bringing a light jacket.';
    }
    return 'Chilly outside — dress warmly before heading out.';
  }

  formatCityLocalTime(
    timezoneOffsetSeconds: number,
    nowMs: number = Date.now()
  ): string {
    const shifted = new Date(nowMs + timezoneOffsetSeconds * 1000);
    const hours24 = shifted.getUTCHours();
    const minutes = shifted.getUTCMinutes();
    const period = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    const hh = String(hours12).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    return `${hh}:${mm} ${period} local time`;
  }

  private async fetchOpenWeather(url: string): Promise<WeatherData> {
    try {
      const data = await new NetworkHelper(url).getData<OpenWeatherResponse>();
      const primaryWeather = data.weather?.[0];
      const iconCode = primaryWeather?.icon ?? '03d';

      return {
        cityName: data.name?.trim() || 'Unknown City',
        country: data.sys?.country?.trim() ?? '',
        temp: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        tempMin: Math.round(data.main.temp_min),
        tempMax: Math.round(data.main.temp_max),
        humidity: Math.round(data.main.humidity),
        windSpeed: Number((data.wind?.speed ?? 0).toFixed(2)),
        description: primaryWeather?.description ?? 'clear sky',
        conditionId: primaryWeather?.id ?? 800,
        isDay: !iconCode.endsWith('n'),
        timezoneOffsetSeconds: data.timezone ?? 0,
        latitude: data.coord?.lat ?? 0,
        longitude: data.coord?.lon ?? 0,
        source: 'openweathermap',
        fetchedAt: Date.now(),
      };
    } catch (error) {
      if (error instanceof NetworkError) {
        if (error.statusCode === 401) {
          throw new Error(
            'Invalid OpenWeatherMap API key (401). Update your key in API Settings or clear it to use free live mode.'
          );
        }
        if (error.statusCode === 404) {
          throw new Error(
            'City not found on OpenWeatherMap. Please verify the city name.'
          );
        }
      }
      throw error;
    }
  }

  private async fetchOpenMeteoForecast(
    latitude: number,
    longitude: number
  ): Promise<OpenMeteoForecastResponse> {
    const url =
      `${API_CONFIG.openMeteoForecastUrl}` +
      `?latitude=${encodeURIComponent(String(latitude))}` +
      `&longitude=${encodeURIComponent(String(longitude))}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m` +
      `&daily=temperature_2m_max,temperature_2m_min` +
      `&wind_speed_unit=ms` +
      `&timezone=auto` +
      `&forecast_days=1`;

    return new NetworkHelper(url).getData<OpenMeteoForecastResponse>();
  }

  private mapOpenMeteoToWeatherData(
    forecast: OpenMeteoForecastResponse,
    cityName: string,
    country: string
  ): WeatherData {
    const current = forecast.current;
    if (!current) {
      throw new Error('Weather data unavailable for this location.');
    }

    const mapped = mapWmoCodeToOpenWeather(current.weather_code);
    const minVal = forecast.daily?.temperature_2m_min?.[0] ?? current.temperature_2m;
    const maxVal = forecast.daily?.temperature_2m_max?.[0] ?? current.temperature_2m;

    return {
      cityName,
      country,
      temp: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      tempMin: Math.round(minVal),
      tempMax: Math.round(maxVal),
      humidity: Math.round(current.relative_humidity_2m),
      windSpeed: Number(current.wind_speed_10m.toFixed(2)),
      description: mapped.description,
      conditionId: mapped.conditionId,
      isDay: current.is_day === 1,
      timezoneOffsetSeconds: forecast.utc_offset_seconds ?? 0,
      latitude: forecast.latitude,
      longitude: forecast.longitude,
      source: 'open-meteo',
      fetchedAt: Date.now(),
    };
  }
}

function mapWmoCodeToOpenWeather(wmoCode: number): {
  conditionId: number;
  description: string;
} {
  const table: Record<number, { conditionId: number; description: string }> = {
    0: { conditionId: 800, description: 'clear sky' },
    1: { conditionId: 801, description: 'mainly clear' },
    2: { conditionId: 802, description: 'few clouds' },
    3: { conditionId: 804, description: 'overcast clouds' },
    45: { conditionId: 741, description: 'foggy' },
    48: { conditionId: 741, description: 'depositing rime fog' },
    51: { conditionId: 300, description: 'light drizzle' },
    53: { conditionId: 301, description: 'moderate drizzle' },
    55: { conditionId: 302, description: 'dense drizzle' },
    56: { conditionId: 311, description: 'freezing drizzle' },
    57: { conditionId: 312, description: 'heavy freezing drizzle' },
    61: { conditionId: 500, description: 'light rain' },
    63: { conditionId: 501, description: 'moderate rain' },
    65: { conditionId: 502, description: 'heavy rain' },
    66: { conditionId: 511, description: 'light freezing rain' },
    67: { conditionId: 511, description: 'heavy freezing rain' },
    71: { conditionId: 600, description: 'light snow' },
    73: { conditionId: 601, description: 'moderate snow' },
    75: { conditionId: 602, description: 'heavy snow' },
    77: { conditionId: 611, description: 'snow grains' },
    80: { conditionId: 520, description: 'light rain showers' },
    81: { conditionId: 521, description: 'rain showers' },
    82: { conditionId: 522, description: 'violent rain showers' },
    85: { conditionId: 620, description: 'light snow showers' },
    86: { conditionId: 621, description: 'heavy snow showers' },
    95: { conditionId: 200, description: 'thunderstorm' },
    96: { conditionId: 201, description: 'thunderstorm with hail' },
    99: { conditionId: 202, description: 'heavy thunderstorm' },
  };

  return table[wmoCode] ?? { conditionId: 803, description: 'broken clouds' };
}
