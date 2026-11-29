import type { PortalData } from '@school-controller/shared';

import { apiUrl } from '@/config/env';
import { getAuthorizationHeader } from '@/features/login/auth-api';

/** The signed-in student's or teacher's own profile and classes. */
export async function fetchPortal(signal?: AbortSignal): Promise<PortalData> {
  let response: Response;
  try {
    response = await fetch(`${apiUrl}/me/portal`, {
      credentials: 'include',
      signal,
      headers: { ...getAuthorizationHeader() }
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error;
    throw new Error('No se pudo conectar con el servidor. Comprueba que la API esté disponible.', {
      cause: error
    });
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) throw new Error('Tu sesión ha vencido. Vuelve a iniciar sesión.');
    throw new Error(body.error?.message ?? 'No se pudo cargar tu información.');
  }
  return body as PortalData;
}
