import { Router } from 'express';

import { getAuthContext, requireAuthentication, requireRoles } from '../auth/auth-middleware.js';
import type { AuthService } from '../auth/auth-service.js';
import type { MeService } from './me-service.js';

export function createMeRouter(service: MeService, authService: AuthService): Router {
  const router = Router();
  router.use(requireAuthentication(authService), requireRoles('STUDENT', 'TEACHER'));
  router.get('/portal', async (_request, response) => {
    const { user } = getAuthContext(response.locals as Record<string, unknown>);
    response.json(await service.getPortal(user.id, user.role));
  });
  return router;
}
