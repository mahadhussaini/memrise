/**
 * Browser Extension Cleanup Script
 * This script runs immediately when the page loads to clean up
 * problematic browser extension attributes before React hydration
 */

(function() {
  'use strict';

  // Only run in browser environment
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  // Comprehensive list of problematic browser extension attributes
  const PROBLEMATIC_ATTRIBUTES = [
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

  /**
   * Remove all problematic attributes from an element
   */
  function removeProblematicAttributes(element: Element) {
    PROBLEMATIC_ATTRIBUTES.forEach(attr => {
      if (element.hasAttribute(attr)) {
        element.removeAttribute(attr);
      }
    });
  }

  /**
   * Clean up all elements with problematic attributes
   */
  function cleanupExistingAttributes() {
    try {
      // Create a comprehensive selector
      const selector = PROBLEMATIC_ATTRIBUTES.map(attr => `[${attr}]`).join(', ');

      const elements = document.querySelectorAll(selector);
      elements.forEach(removeProblematicAttributes);

      // Also check all elements recursively for any remaining attributes
      const allElements = document.querySelectorAll('*');
      allElements.forEach(element => {
        removeProblematicAttributes(element);
      });
    } catch (error) {
      console.warn('Error during browser extension cleanup:', error);
    }
  }

  /**
   * Set up a mutation observer to watch for new attributes
   */
  function setupMutationObserver() {
    if (!window.MutationObserver) {
      console.warn('MutationObserver not supported');
      return;
    }

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes') {
          const target = mutation.target as Element;
          const attributeName = mutation.attributeName;

          if (attributeName && PROBLEMATIC_ATTRIBUTES.includes(attributeName)) {
            target.removeAttribute(attributeName);
          }
        } else if (mutation.type === 'childList') {
          // Clean up new nodes
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              removeProblematicAttributes(element);

              // Also clean up children
              const childElements = element.querySelectorAll('*');
              childElements.forEach(removeProblematicAttributes);
            }
          });
        }
      });
    });

    try {
      observer.observe(document.body, {
        attributes: true,
        childList: true,
        subtree: true,
        attributeFilter: PROBLEMATIC_ATTRIBUTES
      });

      // Store observer for potential cleanup
      ((window as unknown) as { __browserExtensionObserver: MutationObserver }).__browserExtensionObserver = observer;
    } catch (error) {
      console.warn('Error setting up browser extension observer:', error);
    }
  }

  /**
   * Disable browser extension features that might interfere
   */
  function disableBrowserExtensionFeatures() {
    try {
      // Disable Grammarly features
      if ((window as unknown as Record<string, unknown>).grammarly) {
        delete (window as unknown as Record<string, unknown>).grammarly;
      }

      // Disable other potential extension features
      const disableFeatures = [
        'grammarly',
        'Grammarly',
        'lastpass',
        '1password',
        'password',
        'spellcheck'
      ];

      disableFeatures.forEach(feature => {
        if ((window as unknown as Record<string, unknown>)[feature]) {
          (window as unknown as Record<string, unknown>)[feature] = undefined;
        }
      });
    } catch (error) {
      console.warn('Error disabling browser extension features:', error);
    }
  }

  /**
   * Add CSS styles to hide problematic elements
   */
  function addCSSRules() {
    try {
      const style = document.createElement('style');
      style.textContent = `
        /* Hide all browser extension elements */
        ${PROBLEMATIC_ATTRIBUTES.map(attr => `[${attr}]`).join(',\n')} {
          display: none !important;
          visibility: hidden !important;
          opacity: 0 !important;
          pointer-events: none !important;
          position: absolute !important;
          top: -9999px !important;
          left: -9999px !important;
          width: 0 !important;
          height: 0 !important;
          overflow: hidden !important;
          z-index: -9999 !important;
        }

        /* Prevent browser extensions from interfering with inputs */
        input, textarea, [contenteditable] {
          -webkit-spell-check: false !important;
          -moz-spell-check: false !important;
          -ms-spell-check: false !important;
          spell-check: false !important;
        }

        /* Hide Grammarly shadow roots */
        grammarly-shadow-root,
        [data-grammarly-shadow-root] {
          display: none !important;
        }
      `;
      document.head.appendChild(style);
    } catch (error) {
      console.warn('Error adding CSS rules:', error);
    }
  }

  // Run cleanup immediately
  cleanupExistingAttributes();

  // Add CSS rules
  addCSSRules();

  // Disable browser extension features
  disableBrowserExtensionFeatures();

  // Set up observer when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      cleanupExistingAttributes();
      setupMutationObserver();
    });
  } else {
    setupMutationObserver();
  }

  // Run periodic cleanup
  setInterval(cleanupExistingAttributes, 5000);

  // Export cleanup function globally for debugging
  ((window as unknown) as { cleanupBrowserExtensions: typeof cleanupExistingAttributes }).cleanupBrowserExtensions = cleanupExistingAttributes;

  console.log('Browser extension cleanup initialized');
})();
