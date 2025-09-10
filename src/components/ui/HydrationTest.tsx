'use client';

import { useState, useEffect } from 'react';
import { ClientOnly } from './ClientOnly';

/**
 * Test component to verify hydration is working correctly
 * This component can be temporarily added to test hydration fixes
 */
export function HydrationTest() {
  const [clientTime, setClientTime] = useState<string>('Loading...');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setClientTime(new Date().toLocaleTimeString());
  }, []);

  return (
    <div className="fixed top-4 right-4 bg-card border rounded-lg p-3 shadow-lg z-50 text-xs">
      <div className="font-semibold mb-2">Hydration Status</div>
      <div>Mounted: {mounted ? '✅' : '❌'}</div>
      <ClientOnly>
        <div>Client Time: {clientTime}</div>
      </ClientOnly>
      <div>Browser: {typeof window !== 'undefined' ? '✅' : '❌'}</div>
    </div>
  );
}
