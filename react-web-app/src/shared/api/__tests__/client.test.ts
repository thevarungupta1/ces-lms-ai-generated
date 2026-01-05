import { describe, it, expect, beforeEach, vi } from 'vitest';
import { tokenStorage } from '../client';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

describe('tokenStorage', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorageMock.clear();
    // Replace global localStorage with mock
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
  });

  describe('getAccessToken', () => {
    it('should return null when no token is stored', () => {
      expect(tokenStorage.getAccessToken()).toBeNull();
    });

    it('should return stored access token', () => {
      localStorageMock.setItem('accessToken', 'test-access-token');
      expect(tokenStorage.getAccessToken()).toBe('test-access-token');
    });
  });

  describe('getRefreshToken', () => {
    it('should return null when no token is stored', () => {
      expect(tokenStorage.getRefreshToken()).toBeNull();
    });

    it('should return stored refresh token', () => {
      localStorageMock.setItem('refreshToken', 'test-refresh-token');
      expect(tokenStorage.getRefreshToken()).toBe('test-refresh-token');
    });
  });

  describe('setTokens', () => {
    it('should store both access and refresh tokens', () => {
      tokenStorage.setTokens('access-123', 'refresh-456');
      expect(localStorageMock.getItem('accessToken')).toBe('access-123');
      expect(localStorageMock.getItem('refreshToken')).toBe('refresh-456');
    });
  });

  describe('clearTokens', () => {
    it('should remove both tokens from storage', () => {
      tokenStorage.setTokens('access-123', 'refresh-456');
      tokenStorage.clearTokens();
      expect(tokenStorage.getAccessToken()).toBeNull();
      expect(tokenStorage.getRefreshToken()).toBeNull();
    });
  });
});

