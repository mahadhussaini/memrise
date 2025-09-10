// Metadata types are handled by Next.js automatically

/**
 * Component to add meta tags that disable browser extensions
 */
export function BrowserExtensionHead() {
  return (
    <>
      {/* Disable Grammarly */}
      <meta name="grammarly-disable" content="true" />
      <meta name="grammarly-shadow-root" content="false" />

      {/* Disable other browser extensions */}
      <meta name="lastpass-disable" content="true" />
      <meta name="1password-disable" content="true" />
      <meta name="dashlane-disable" content="true" />

      {/* Prevent browser extension interference */}
      <meta name="data-no-browser-extension" content="true" />

      {/* Disable spell check to prevent interference */}
      <meta name="spellcheck" content="false" />
    </>
  );
}
