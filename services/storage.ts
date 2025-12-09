
import { User, Role, Customer, Channel, Product, OperationLog, SystemConfig, Broker } from '../types';
import { MOCK_USERS, MOCK_ROLES, MOCK_CUSTOMERS, MOCK_CHANNELS, MOCK_PRODUCTS, MOCK_LOGS, MOCK_CONFIG, MOCK_BROKERS } from '../constants';

const DB_PREFIX = 'educrm_db_v1_';

const KEYS = {
  USERS: 'users',
  ROLES: 'roles',
  CUSTOMERS: 'customers',
  CHANNELS: 'channels',
  BROKERS: 'brokers',
  PRODUCTS: 'products',
  LOGS: 'logs',
  CONFIG: 'config'
};

class StorageService {
  /**
   * Loads data from localStorage with robustness checks.
   * 
   * @param key The database key suffix
   * @param defaultValue The default mock data to use if DB is empty
   * @param migrator Optional function to upgrade old data to new schema
   */
  private load<T>(key: string, defaultValue: T, migrator?: (data: any) => T): T {
    const storageKey = `${DB_PREFIX}${key}`;
    try {
      const stored = localStorage.getItem(storageKey);
      
      // 1. If no data exists, initialize with default (Mock) data and save it.
      if (stored === null) {
        this.save(key, defaultValue);
        return defaultValue;
      }

      // 2. Parse data
      const parsed = JSON.parse(stored);
      
      // 3. Apply migration logic (e.g. adding missing fields from new versions)
      // This prevents "data washed away" when you add new features.
      if (migrator) {
        return migrator(parsed);
      }
      
      return parsed as T;
    } catch (error) {
      console.error(`[Storage] Failed to load ${key}:`, error);
      
      // 4. Safety Mechanism: Backup corrupt data instead of silently deleting it.
      const corruptData = localStorage.getItem(storageKey);
      if (corruptData) {
          const backupKey = `${storageKey}_backup_${Date.now()}`;
          localStorage.setItem(backupKey, corruptData);
          console.warn(`[Storage] Corrupt data backed up to ${backupKey}`);
      }
      
      // Return default so app doesn't crash, but next save will overwrite (after backup).
      return defaultValue;
    }
  }

  // Generic save method
  save<T>(key: string, data: T): void {
    const storageKey = `${DB_PREFIX}${key}`;
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch (error) {
      console.error(`[Storage] Failed to save ${key}:`, error);
    }
  }

  // --- Type-Safe Accessors ---

  getUsers() { return this.load(KEYS.USERS, MOCK_USERS); }
  saveUsers(data: User[]) { this.save(KEYS.USERS, data); }

  getRoles() { return this.load(KEYS.ROLES, MOCK_ROLES); }
  saveRoles(data: Role[]) { this.save(KEYS.ROLES, data); }

  getCustomers() {
    return this.load(KEYS.CUSTOMERS, MOCK_CUSTOMERS, (data) => {
      // Schema Migration: Ensure arrays exist for new fields
      if (!Array.isArray(data)) return MOCK_CUSTOMERS;
      return data.map(c => ({
        ...c,
        timeline: Array.isArray(c.timeline) ? c.timeline : [],
        reminders: Array.isArray(c.reminders) ? c.reminders : [],
        // Protect against undefined status if added in future
        status: c.status || 'PROTECTED' 
      }));
    });
  }
  saveCustomers(data: Customer[]) { this.save(KEYS.CUSTOMERS, data); }

  getChannels() { return this.load(KEYS.CHANNELS, MOCK_CHANNELS); }
  saveChannels(data: Channel[]) { this.save(KEYS.CHANNELS, data); }

  getBrokers() { 
      return this.load(KEYS.BROKERS, MOCK_BROKERS, (data) => {
          if (!Array.isArray(data)) return MOCK_BROKERS;
          return data.map(b => ({
              ...b,
              referrals: Array.isArray(b.referrals) ? b.referrals : []
          }));
      }); 
  }
  saveBrokers(data: Broker[]) { this.save(KEYS.BROKERS, data); }

  getProducts() { return this.load(KEYS.PRODUCTS, MOCK_PRODUCTS); }
  saveProducts(data: Product[]) { this.save(KEYS.PRODUCTS, data); }

  getLogs() { return this.load(KEYS.LOGS, MOCK_LOGS); }
  saveLogs(data: OperationLog[]) { this.save(KEYS.LOGS, data); }

  getConfig() {
    return this.load(KEYS.CONFIG, MOCK_CONFIG, (data) => {
        // Schema Migration: Merge with default config to ensure new settings keys are present
        return { ...MOCK_CONFIG, ...data };
    });
  }
  saveConfig(data: SystemConfig) { this.save(KEYS.CONFIG, data); }

  // Factory Reset
  clear() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(`${DB_PREFIX}${k}`));
    console.log('[Storage] Database cleared.');
  }
}

export const db = new StorageService();
