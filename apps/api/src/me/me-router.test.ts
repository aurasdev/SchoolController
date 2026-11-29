import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

import { createApp } from '../app.js';
import type { AuthService } from '../auth/auth-service.js';
import type { UserRole } from '../auth/auth-types.js';
import { createMeRouter } from './me-router.js';
import type { MeService } from './me-service.js';

function setup(role: UserRole = 'STUDENT') {
  const service: MeService = {
    getPortal: vi.fn().mockResolvedValue({ kind: 'student', name: 'Ana', details: [], classes: [] })
  };
  const auth: AuthService = {
    login: vi.fn(),
    logout: vi.fn(),
    authenticate: vi.fn().mockResolvedValue({
      sessionId: 'session',
      user: { id: 'user-1', email: 'a@x.mx', firstName: 'Ana', lastName: 'Ruiz', role }
    })
  };
  const app = createApp({
    meRouter: createMeRouter(service, auth),
    database: { checkConnection: vi.fn() }
  });
  return { app, service };
}

const get = (app: ReturnType<typeof setup>['app']) =>
  request(app).get('/me/portal').set('Authorization', 'Bearer token');

describe('me routes', () => {
  it('requires authentication', async () => {
    const { app, service } = setup();
    expect((await request(app).get('/me/portal')).status).toBe(401);
    expect(service.getPortal).not.toHaveBeenCalled();
  });

  it.each(['STUDENT', 'TEACHER'] as const)('serves the %s only their own portal', async (role) => {
    const { app, service } = setup(role);
    const response = await get(app);
    expect(response.status).toBe(200);
    expect(service.getPortal).toHaveBeenCalledWith('user-1', role);
  });

  it.each(['ADMIN', 'COORDINATOR'] as const)('does not serve the portal to %s', async (role) => {
    const { app, service } = setup(role);
    expect((await get(app)).status).toBe(403);
    expect(service.getPortal).not.toHaveBeenCalled();
  });
});
