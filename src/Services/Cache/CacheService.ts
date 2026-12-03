import AsyncStorage from '@react-native-async-storage/async-storage';

type CacheData<T> = {
    data: T;
    expiresAt: number;
};

export class CacheService {
    private static prefix = '@cache:';

    static async set<T>(key: string,  data: T, duration: number = 300000): Promise<void> {

        const cache: CacheData<T> = {
            data,
            expiresAt: Date.now() + duration,
        };

        await AsyncStorage.setItem(
            this.prefix + key,
            JSON.stringify(cache)
        );
    }

    static async get<T>(key: string): Promise<T | null> {
        const value = await AsyncStorage.getItem(
            this.prefix + key
        );

        if (value === null) return null;

        const cache: CacheData<T> = JSON.parse(value);

        if (Date.now() >= cache.expiresAt) {
            await this.remove(key);
            return null;
        }

        return cache.data;
    }

    static async remove(key: string): Promise<void> {
        await AsyncStorage.removeItem(this.prefix + key);
    }

    static async clear(): Promise<void> {
        const keys = await AsyncStorage.getAllKeys();

        const cacheKeys = keys.filter(
            key => key.startsWith(this.prefix)
        );

        await AsyncStorage.multiRemove(cacheKeys);
    }
}