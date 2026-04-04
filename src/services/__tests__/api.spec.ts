/**
 * Tests for the Axios API instance (src/services/api.ts).
 *
 * jest.mock factories run when the mocked module is first required,
 * which (due to import hoisting) happens before any variable declarations
 * in this file. All mock state must therefore live inside the factory's
 * own closure. Interceptors are retrieved afterwards via jest.requireMock.
 */

jest.mock('axios', () => {
  const instance = {
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };
  return {
    __esModule: true,
    default: { create: jest.fn(() => instance) },
  };
});

jest.mock('../storage', () => ({
  __esModule: true,
  default: {
    getToken: jest.fn(),
    clearAll: jest.fn().mockResolvedValue(undefined),
  },
}));

jest.mock('../../store', () => ({
  store: { dispatch: jest.fn() },
}));

import storage from '../storage';
import { store } from '../../store';

// Import api AFTER mocks so interceptors are registered
import '../api';

describe('API service interceptors', () => {
  let requestInterceptor: (config: any) => Promise<any>;
  let responseSuccessInterceptor: (response: any) => any;
  let responseErrorInterceptor: (error: any) => Promise<any>;

  beforeAll(() => {
    // api.ts has already run and registered interceptors — extract them
    const axios = jest.requireMock('axios') as any;
    const instance = axios.default.create.mock.results[0].value;
    [requestInterceptor] = instance.interceptors.request.use.mock.calls[0];
    [responseSuccessInterceptor, responseErrorInterceptor] =
      instance.interceptors.response.use.mock.calls[0];
  });

  beforeEach(() => jest.clearAllMocks());

  describe('request interceptor', () => {
    it('attaches Authorization header when a token exists in storage', async () => {
      (storage.getToken as jest.Mock).mockResolvedValue('my-token');
      const config = { headers: {} as Record<string, string> };

      const result = await requestInterceptor(config);

      expect(result.headers.Authorization).toBe('Bearer my-token');
    });

    it('does not attach Authorization header when no token is stored', async () => {
      (storage.getToken as jest.Mock).mockResolvedValue(null);
      const config = { headers: {} as Record<string, string> };

      const result = await requestInterceptor(config);

      expect(result.headers.Authorization).toBeUndefined();
    });
  });

  describe('response interceptor', () => {
    it('passes successful responses through unchanged', () => {
      const response = { status: 200, data: { ok: true } };
      expect(responseSuccessInterceptor(response)).toBe(response);
    });

    it('clears storage and dispatches logout on 401', async () => {
      const error = { response: { status: 401 } };

      await expect(responseErrorInterceptor(error)).rejects.toEqual(error);

      expect(storage.clearAll).toHaveBeenCalled();
      expect(store.dispatch).toHaveBeenCalled();
    });

    it('does not clear storage for non-401 errors', async () => {
      const error = { response: { status: 500 } };

      await expect(responseErrorInterceptor(error)).rejects.toEqual(error);

      expect(storage.clearAll).not.toHaveBeenCalled();
    });

    it('does not clear storage for network errors (no response object)', async () => {
      const error = { message: 'Network Error' };

      await expect(responseErrorInterceptor(error)).rejects.toEqual(error);

      expect(storage.clearAll).not.toHaveBeenCalled();
    });
  });
});
