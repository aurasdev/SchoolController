import type { PortalData } from '@school-controller/shared';
import { useCallback, useEffect, useState } from 'react';

import { fetchPortal } from '@/features/portal/portal-api';

export function usePortal() {
  const [data, setData] = useState<PortalData>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      setData(await fetchPortal(signal));
      setError('');
    } catch (cause) {
      if (cause instanceof Error && cause.name === 'AbortError') return;
      setError(cause instanceof Error ? cause.message : 'No se pudo cargar tu información.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { data, error, loading, reload: load };
}
