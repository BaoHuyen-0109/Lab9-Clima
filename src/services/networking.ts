import { API_CONFIG } from '../constants/constants';

export class NetworkError extends Error {
  readonly statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'NetworkError';
    this.statusCode = statusCode;
  }
}

/**
 * HTTP helper analogous to Clima's `networking.dart` (`NetworkHelper`).
 * Fetches JSON over HTTPS with timeout protection and structured error mapping.
 */
export class NetworkHelper {
  constructor(private readonly url: string) {}

  async getData<T>(timeoutMs: number = API_CONFIG.requestTimeoutMs): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(this.url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      const rawText = await response.text();
      let parsed: unknown = null;
      if (rawText.length > 0) {
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = null;
        }
      }

      if (!response.ok) {
        const apiMessage = extractApiErrorMessage(parsed);
        throw new NetworkError(
          apiMessage ?? `Request failed with HTTP ${response.status}.`,
          response.status
        );
      }

      if (parsed === null) {
        throw new NetworkError('Received an empty or invalid JSON response.');
      }

      return parsed as T;
    } catch (error) {
      if (error instanceof NetworkError) {
        throw error;
      }
      if (error instanceof Error && error.name === 'AbortError') {
        throw new NetworkError(
          'Weather request timed out. Please check your connection and try again.'
        );
      }
      throw new NetworkError(
        error instanceof Error
          ? error.message
          : 'Unable to connect to the weather service.'
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }
}

function extractApiErrorMessage(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object') {
    return undefined;
  }
  const record = payload as Record<string, unknown>;
  if (typeof record.message === 'string' && record.message.trim().length > 0) {
    return record.message;
  }
  if (typeof record.reason === 'string' && record.reason.trim().length > 0) {
    return record.reason;
  }
  return undefined;
}
