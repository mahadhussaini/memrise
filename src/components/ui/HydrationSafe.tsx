'use client';

import { useEffect, useState, ReactNode, ComponentType } from 'react';

/**
 * Wrapper component that prevents hydration mismatches by delaying rendering
 * until after hydration is complete
 */
interface HydrationSafeProps {
  children: ReactNode;
  fallback?: ReactNode;
  delay?: number;
}

export function HydrationSafe({ children, fallback = null, delay = 0 }: HydrationSafeProps) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setHydrated(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  if (!hydrated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

/**
 * Higher-order component that makes any component hydration-safe
 */
export function withHydrationSafe<P extends object>(
  Component: ComponentType<P>,
  options: { fallback?: ReactNode; delay?: number } = {}
) {
  const HydrationSafeComponent = (props: P) => (
    <HydrationSafe {...options}>
      <Component {...props} />
    </HydrationSafe>
  );

  HydrationSafeComponent.displayName = `HydrationSafe(${Component.displayName || Component.name})`;

  return HydrationSafeComponent;
}

/**
 * Component that only renders on the client side with a loading state
 */
export function ClientSideOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

/**
 * Safe wrapper for components that use browser APIs
 */
export function BrowserSafe({ children, ssrFallback = null }: { children: ReactNode; ssrFallback?: ReactNode }) {
  const [isBrowser, setIsBrowser] = useState(false);

  useEffect(() => {
    setIsBrowser(typeof window !== 'undefined');
  }, []);

  if (!isBrowser) {
    return <>{ssrFallback}</>;
  }

  return <>{children}</>;
}
