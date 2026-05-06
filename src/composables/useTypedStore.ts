// src/composables/useTypedStore.ts
// Canonical re-export of the typed useStore from the root store.
// Feature composables should use this instead of importing Vuex's useStore directly.

export { useStore, key, store } from '@/store';
export type { RootState } from '@/store/types';
