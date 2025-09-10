import React, { useEffect, useRef, useCallback } from 'react';

/**
 * Hook to protect against browser extension interference
 */
export function useBrowserExtensionProtection(options?: {
  elementRef?: React.RefObject<HTMLElement>;
  disableSpellcheck?: boolean;
  watchAttributes?: boolean;
}) {
  const {
    elementRef,
    disableSpellcheck = true,
    watchAttributes = true
  } = options || {};

  const observerRef = useRef<MutationObserver | null>(null);

  const cleanupElement = useCallback((element: HTMLElement) => {
    // List of attributes to remove
    const attributesToRemove = [
      'data-new-gr-c-s-check-loaded',
      'data-gr-ext-installed',
      'data-grammarly-shadow-root',
      'data-lastpass-root-id',
      'data-lastpass-password-id',
      'data-1password-fill-target',
      'data-1password-filled'
    ];

    // Remove problematic attributes
    attributesToRemove.forEach(attr => {
      if (element.hasAttribute(attr)) {
        element.removeAttribute(attr);
      }
    });

    // Disable spellcheck if requested
    if (disableSpellcheck && (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA')) {
      element.setAttribute('spellcheck', 'false');
      element.style.setProperty('-webkit-spell-check', 'false', 'important');
      element.style.setProperty('-moz-spell-check', 'false', 'important');
      element.style.setProperty('-ms-spell-check', 'false', 'important');
    }

    // Add protection attribute
    element.setAttribute('data-no-browser-extension', 'true');
  }, [disableSpellcheck]);

  useEffect(() => {
    const element = elementRef?.current || document.body;

    if (element) {
      // Clean up immediately
      cleanupElement(element);

      // Set up observer if requested
      if (watchAttributes && window.MutationObserver) {
        observerRef.current = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
            if (mutation.type === 'attributes') {
              const target = mutation.target as HTMLElement;
              const attributeName = mutation.attributeName;

              const problematicAttributes = [
                'data-new-gr-c-s-check-loaded',
                'data-gr-ext-installed',
                'data-grammarly-shadow-root',
                'data-lastpass-root-id',
                'data-lastpass-password-id',
                'data-1password-fill-target',
                'data-1password-filled'
              ];

              if (attributeName && problematicAttributes.includes(attributeName)) {
                target.removeAttribute(attributeName);
              }
            }
          });
        });

        observerRef.current.observe(element, {
          attributes: true,
          subtree: true,
          attributeFilter: [
            'data-new-gr-c-s-check-loaded',
            'data-gr-ext-installed',
            'data-grammarly-shadow-root',
            'data-lastpass-root-id',
            'data-lastpass-password-id',
            'data-1password-fill-target',
            'data-1password-filled'
          ]
        });
      }
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [elementRef, cleanupElement, watchAttributes]);

  // Return cleanup function for manual use
  const manualCleanup = useCallback(() => {
    const element = elementRef?.current || document.body;
    if (element) {
      cleanupElement(element);
    }
  }, [elementRef, cleanupElement]);

  return {
    cleanup: manualCleanup,
    element: elementRef?.current || null
  };
}

/**
 * Example usage:
 * const MyComponent = () => {
 *   const ref = useRef<HTMLDivElement>(null);
 *   useBrowserExtensionProtection({ elementRef: ref });
 *
 *   return (
 *     <div ref={ref} data-no-browser-extension="true">
 *       // Your content
 *     </div>
 *   );
 * };
 */
