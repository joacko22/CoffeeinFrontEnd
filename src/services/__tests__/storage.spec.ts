import AsyncStorage from '@react-native-async-storage/async-storage';
import storage from '../storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('storage service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('saveToken / getToken / removeToken', () => {
    it('saveToken stores value under access_token key', async () => {
      await storage.saveToken('my-jwt');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('access_token', 'my-jwt');
    });

    it('getToken retrieves value stored under access_token key', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce('stored-jwt');
      const token = await storage.getToken();
      expect(token).toBe('stored-jwt');
      expect(AsyncStorage.getItem).toHaveBeenCalledWith('access_token');
    });

    it('getToken returns null when nothing is stored', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);
      expect(await storage.getToken()).toBeNull();
    });

    it('getToken returns null and does not throw on AsyncStorage error', async () => {
      (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(new Error('read error'));
      const token = await storage.getToken();
      expect(token).toBeNull();
    });

    it('removeToken calls removeItem with access_token key', async () => {
      await storage.removeToken();
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('access_token');
    });
  });

  describe('saveUser / getUser', () => {
    const user = { id: 'u1', email: 'test@test.com', role: 'CUSTOMER' };

    it('saveUser serializes the user to JSON before storing', async () => {
      await storage.saveUser(user);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('user_data', JSON.stringify(user));
    });

    it('getUser deserializes and returns the stored user', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify(user));
      const result = await storage.getUser();
      expect(result).toEqual(user);
    });

    it('getUser returns null when nothing is stored', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);
      expect(await storage.getUser()).toBeNull();
    });

    it('getUser returns null and does not throw on AsyncStorage error', async () => {
      (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(new Error('read error'));
      expect(await storage.getUser()).toBeNull();
    });
  });

  describe('clearAll', () => {
    it('removes both token and user keys', async () => {
      await storage.clearAll();
      expect(AsyncStorage.multiRemove).toHaveBeenCalledWith(['access_token', 'user_data']);
    });
  });
});
