'use client';

import { useEffect, useState } from 'react';
import { useHyperDeliveryStore } from '@/lib/store';

export function StoreSync() {
  useEffect(() => {
    useHyperDeliveryStore.persist.rehydrate();
    const onStorage = (event: StorageEvent) => {
      if (event.key === useHyperDeliveryStore.persist.getOptions().name) useHyperDeliveryStore.persist.rehydrate();
    };
    const onFocus = () => useHyperDeliveryStore.persist.rehydrate();
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', onFocus);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', onFocus);
    };
  }, []);
  return null;
}

export function useStoreHydrated() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (useHyperDeliveryStore.persist.hasHydrated()) setReady(true);
    return useHyperDeliveryStore.persist.onFinishHydration(() => setReady(true));
  }, []);
  return ready;
}
