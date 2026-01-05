import { describe, it, expect } from 'vitest';
import { ApiException } from '../errors';
import { ApiResponse } from '../types';

describe('ApiException', () => {
  describe('constructor', () => {
    it('should create exception with message and status code', () => {
      const error = new ApiException('Test error', 400);
      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(400);
      expect(error.name).toBe('ApiException');
    });

    it('should include errors array', () => {
      const errors = [{ path: 'email', message: 'Invalid email' }];
      const error = new ApiException('Validation failed', 400, errors);
      expect(error.errors).toEqual(errors);
    });

    it('should include original error', () => {
      const originalError = new Error('Original');
      const error = new ApiException('Wrapped error', 500, undefined, originalError);
      expect(error.originalError).toBe(originalError);
    });
  });

  describe('fromResponse', () => {
    it('should create exception from API response', () => {
      const response: ApiResponse = {
        success: false,
        message: 'Validation failed',
        errors: [{ path: 'email', message: 'Invalid email' }],
      };
      const error = ApiException.fromResponse(response, 400);
      expect(error.message).toBe('Validation failed');
      expect(error.statusCode).toBe(400);
      expect(error.errors).toEqual(response.errors);
    });

    it('should use default message when not provided', () => {
      const response: ApiResponse = {
        success: false,
        message: '',
      };
      const error = ApiException.fromResponse(response, 500);
      expect(error.message).toBe('An error occurred');
    });
  });

  describe('fromError', () => {
    it('should handle axios error with response', () => {
      const axiosError = {
        response: {
          status: 404,
          data: {
            success: false,
            message: 'Not found',
            errors: [{ message: 'Resource not found' }],
          },
        },
      };
      const error = ApiException.fromError(axiosError);
      expect(error.message).toBe('Not found');
      expect(error.statusCode).toBe(404);
      expect(error.errors).toEqual([{ message: 'Resource not found' }]);
    });

    it('should handle axios error without response (network error)', () => {
      const axiosError = {
        request: {},
        message: 'Network Error',
      };
      const error = ApiException.fromError(axiosError);
      expect(error.message).toBe('Network error. Please check your connection.');
      expect(error.statusCode).toBe(0);
    });

    it('should handle generic error', () => {
      const genericError = new Error('Something went wrong');
      const error = ApiException.fromError(genericError);
      expect(error.message).toBe('Something went wrong');
      expect(error.statusCode).toBe(500);
    });

    it('should handle error without message', () => {
      const error = ApiException.fromError({});
      expect(error.message).toBe('An unexpected error occurred');
    });
  });
});

