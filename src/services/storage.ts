/**
 * Small key-value store on the phone (AsyncStorage). If the installed app was built before
 * AsyncStorage was added (old debug build + new JS from Metro), the native part is missing and
 * importing it throws — then this falls back to memory only, so the app still opens
 * (it just won't remember things until the app is rebuilt).
 */
type Store = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

function memoryStore(): Store {
  const m = new Map<string, string>();
  return {
    getItem: async k => m.get(k) ?? null,
    setItem: async (k, v) => {
      m.set(k, v);
    },
    removeItem: async k => {
      m.delete(k);
    },
  };
}

let store: Store;
try {
  const mod = require('@react-native-async-storage/async-storage');
  store = (mod?.default ?? mod) as Store;
  if (!store?.getItem) {
    throw new Error('AsyncStorage unavailable');
  }
} catch {
  console.warn('[storage] AsyncStorage native module missing — rebuild the app (npx react-native run-android). Using memory for now.');
  store = memoryStore();
}

export default store;
