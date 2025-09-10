'use client';

import { ReactNode, useEffect, useState } from 'react';

/**
 * Component that suppresses hydration warnings for specific elements
 * and provides additional browser extension protection
 */
interface SuppressHydrationWarningProps {
  children: ReactNode;
  className?: string;
  id?: string;
  'data-no-browser-extension'?: boolean;
}

export function SuppressHydrationWarning({
  children,
  className,
  id,
  'data-no-browser-extension': noBrowserExtension = true,
  ...props
}: SuppressHydrationWarningProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Additional cleanup for this specific element
    const element = document.getElementById(id || '');
    if (element) {
      // Remove any browser extension attributes from this element
      const attributesToRemove = [
        'data-new-gr-c-s-check-loaded',
        'data-gr-ext-installed',
        'data-grammarly-shadow-root',
        'data-lastpass-root-id',
        'data-1password-fill-target'
      ];

      attributesToRemove.forEach(attr => {
        if (element.hasAttribute(attr)) {
          element.removeAttribute(attr);
        }
      });
    }
  }, [id]);

  // Don't render anything on the server to prevent hydration mismatches
  if (!mounted) {
    return null;
  }

  const componentProps = {
    ...props,
    className,
    id,
    ...(noBrowserExtension && { 'data-no-browser-extension': true }),
    suppressHydrationWarning: true,
  };

  return <div {...componentProps}>{children}</div>;
}

/**
 * Higher-order component to wrap form inputs that are commonly affected by browser extensions
 */
interface SafeInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  'data-no-browser-extension'?: boolean;
}

export function SafeInput({ 'data-no-browser-extension': noBrowserExtension = true, ...props }: SafeInputProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <input {...props} value="" readOnly />;
  }

  return (
    <input
      {...props}
      data-no-browser-extension={noBrowserExtension}
      suppressHydrationWarning
    />
  );
}

/**
 * Higher-order component to wrap textarea elements
 */
interface SafeTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  'data-no-browser-extension'?: boolean;
}

export function SafeTextarea({ 'data-no-browser-extension': noBrowserExtension = true, ...props }: SafeTextareaProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <textarea {...props} value="" readOnly />;
  }

  return (
    <textarea
      {...props}
      data-no-browser-extension={noBrowserExtension}
      suppressHydrationWarning
    />
  );
}
