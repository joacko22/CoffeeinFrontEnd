import AsyncStorage from '@react-native-async-storage/async-storage';

const StorageKeys = {
    TOKEN: 'access_token',
    USER: 'user_data',
    THEME: 'theme_mode',
};

const storage = {
    saveToken: async (token: string) => {
        try {
            await AsyncStorage.setItem(StorageKeys.TOKEN, token);
        } catch (e) {
            console.error('Error saving token', e);
        }
    },

    getToken: async () => {
        try {
            return await AsyncStorage.getItem(StorageKeys.TOKEN);
        } catch (e) {
            console.error('Error getting token', e);
            return null;
        }
    },

    removeToken: async () => {
        try {
            await AsyncStorage.removeItem(StorageKeys.TOKEN);
        } catch (e) {
            console.error('Error removing token', e);
        }
    },

    saveUser: async (user: any) => {
        try {
            await AsyncStorage.setItem(StorageKeys.USER, JSON.stringify(user));
        } catch (e) {
            console.error('Error saving user data', e);
        }
    },

    getUser: async () => {
        try {
            const user = await AsyncStorage.getItem(StorageKeys.USER);
            return user ? JSON.parse(user) : null;
        } catch (e) {
            console.error('Error getting user data', e);
            return null;
        }
    },

    clearAll: async () => {
        try {
            await AsyncStorage.multiRemove([StorageKeys.TOKEN, StorageKeys.USER]);
        } catch (e) {
            console.error('Error clearing storage', e);
        }
    },
};

export default storage;
