'use client';

import { usePathname, useSearchParams } from 'next/navigation';

/**
 * Builds URLs for the current route with the given search params applied.
 * A `null` value removes the param.
 */
export function useSearchParamsUrl() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const buildUrl = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams);

    for (const [key, value] of Object.entries(updates)) {
      if (value === null) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    return `${pathname}?${params.toString()}`;
  };

  return { searchParams, buildUrl };
}
