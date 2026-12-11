'use client';

import { useSyncExternalStore } from 'react';

const format = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

const subscribe = (onChange: () => void) => {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
};

export function useTodayWIB() {
  return useSyncExternalStore(
    subscribe,
    () => format.format(new Date()),
    () => '',
  );
}
