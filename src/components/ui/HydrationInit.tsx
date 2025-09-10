'use client';

import { useEffect } from 'react';
import { cleanupBrowserExtensions } from '@/lib/hydration';

/**
 * Component that initializes hydration cleanup on client-side mount
 */
export function HydrationInit() {
  useEffect(() => {
    // Clean up browser extension attributes that cause hydration mismatches
    const cleanup = cleanupBrowserExtensions();

    // Return cleanup function to remove event listeners on unmount
    return cleanup;
  }, []);

  // This component doesn't render anything
  return null;
}