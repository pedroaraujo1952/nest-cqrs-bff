export abstract class KeyValueStorageProvider {
  abstract get<T>(key: string): Promise<T>;
  abstract set<T>(key: string, value: T): Promise<void>;
}

export const KeyValueStorageProviderToken = Symbol.for(
  'KeyValueStorageProvider',
);
