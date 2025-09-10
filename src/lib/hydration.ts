/**
 * Utilities for handling React hydration issues
 */

import * as React from 'react';

/**
 * Clean up browser extension attributes that can cause hydration mismatches
 */
export function cleanupBrowserExtensions() {
  if (typeof window === 'undefined') return;

  // Comprehensive list of browser extension attributes that cause issues
  const problematicAttributes = [
    'data-new-gr-c-s-check-loaded',
    'data-gr-ext-installed',
    'data-grammarly-shadow-root',
    'data-lastpass-root-id',
    'data-lastpass-password-id',
    'data-lastpass-icon-visible',
    'data-1password-fill-target',
    'data-1password-filled',
    'data-1password-extension-id',
    '_firefox-extension-id',
    '_chrome-extension-id',
    'data-react-helmet',
    'data-styled-components',
    'data-styled-version',
    'data-styled-components-is-local',
    'data-styled-id',
    'data-emotion',
    'data-emotion-css',
    'data-rh',
    'data-lighthouse-ignored',
    'data-new-gr-c-s-loaded',
    'data-new-gr-c-s-loaded-at',
    'data-grammarly-partner-attribution-id',
    'data-grammarly-partner-attribution-value',
    'data-grammarly-uuid',
    'data-grammarly-mode',
    'data-grammarly-document-type',
    'data-grammarly-editor',
    'data-grammarly-safari-extension',
    'data-grammarly-chrome-extension',
    'data-grammarly-firefox-extension',
    'data-grammarly-edge-extension',
    'data-grammarly-word-addin',
    'data-grammarly-outlook-addin',
    'data-grammarly-clientside-postpress',
    'data-grammarly-clientside-prepress',
    'data-grammarly-clientside-telemetry-payload',
    'data-grammarly-clientside-telemetry-enabled',
    'data-grammarly-clientside-telemetry-id',
    'data-grammarly-clientside-telemetry-version',
    'data-grammarly-clientside-telemetry-platform',
    'data-grammarly-clientside-telemetry-browser',
    'data-grammarly-clientside-telemetry-os',
    'data-grammarly-clientside-telemetry-locale',
    'data-grammarly-clientside-telemetry-timezone',
    'data-grammarly-clientside-telemetry-screen-resolution',
    'data-grammarly-clientside-telemetry-viewport-size',
    'data-grammarly-clientside-telemetry-user-agent',
    'data-grammarly-clientside-telemetry-session-id',
    'data-grammarly-clientside-telemetry-page-load-id',
    'data-grammarly-clientside-telemetry-page-view-id',
    'data-grammarly-clientside-telemetry-user-id',
    'data-grammarly-clientside-telemetry-anonymous-user-id',
    'data-grammarly-clientside-telemetry-authenticated-user-id',
    'data-grammarly-clientside-telemetry-experiment-id',
    'data-grammarly-clientside-telemetry-experiment-variant',
    'data-grammarly-clientside-telemetry-feature-flag',
    'data-grammarly-clientside-telemetry-feature-flag-value',
    'data-grammarly-clientside-telemetry-custom-property',
    'data-grammarly-clientside-telemetry-custom-property-value',
  ];

  // Create a comprehensive selector for all problematic attributes
  const selector = problematicAttributes.map(attr => `[${attr}]`).join(', ');

  // Function to remove all problematic attributes from an element
  const removeProblematicAttributes = (element: Element) => {
    problematicAttributes.forEach(attr => {
      if (element.hasAttribute(attr)) {
        element.removeAttribute(attr);
      }
    });
  };

  // Remove existing problematic attributes immediately
  const cleanupExistingAttributes = () => {
    try {
      const elements = document.querySelectorAll(selector);
      elements.forEach(removeProblematicAttributes);
    } catch (error) {
      console.warn('Error cleaning up existing attributes:', error);
    }
  };

  // Run initial cleanup
  cleanupExistingAttributes();

  // Set up MutationObserver to watch for new attributes
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'attributes') {
        const target = mutation.target as Element;
        const attributeName = mutation.attributeName;

        if (attributeName && problematicAttributes.includes(attributeName)) {
          // Remove the problematic attribute immediately
          target.removeAttribute(attributeName);

          // Only log in development mode to avoid console spam
          if (process.env.NODE_ENV === 'development') {
            console.warn(`Removed problematic browser extension attribute: ${attributeName}`);
          }
        }
      } else if (mutation.type === 'childList') {
        // Check new nodes for problematic attributes
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;
            removeProblematicAttributes(element);

            // Also check children recursively
            const childElements = element.querySelectorAll('*');
            childElements.forEach(removeProblematicAttributes);
          }
        });
      }
    });
  });

  // Start observing with comprehensive options
  try {
    observer.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: problematicAttributes
    });
  } catch (error) {
    console.warn('Error setting up MutationObserver:', error);
  }

  // Set up periodic cleanup as a backup
  const intervalId = setInterval(cleanupExistingAttributes, 5000); // Every 5 seconds

  // Return cleanup function
  return () => {
    observer.disconnect();
    clearInterval(intervalId);
  };
}

/**
 * Safe localStorage access that doesn't cause hydration mismatches
 */
export function safeLocalStorage() {
  if (typeof window === 'undefined') {
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
    };
  }

  try {
    return window.localStorage;
  } catch (error) {
    // localStorage might be disabled or in private browsing mode
    console.warn('localStorage is not available:', error);
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
    };
  }
}

/**
 * Safe sessionStorage access
 */
export function safeSessionStorage() {
  if (typeof window === 'undefined') {
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
    };
  }

  try {
    return window.sessionStorage;
  } catch (error) {
    console.warn('sessionStorage is not available:', error);
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
    };
  }
}

/**
 * Debounced function to prevent rapid re-renders
 */
export function debounce<T extends (...args: unknown[]) => void>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttled function to limit function calls
 */
export function throttle<T extends (...args: unknown[]) => void>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Hook to detect if we're in a browser environment
 */
export function useIsBrowser(): boolean {
  const [isBrowser, setIsBrowser] = React.useState(false);

  React.useEffect(() => {
    setIsBrowser(true);
  }, []);

  return isBrowser;
}

/**
 * Safe way to access window object
 */
export function getWindow(): Window | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return window;
}

/**
 * Safe way to access document object
 */
export function getDocument(): Document | null {
  if (typeof document === 'undefined') {
    return null;
  }
  return document;
}
