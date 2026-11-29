import cors from 'cors';
import cookieParser from 'cookie-parser';
import express, { type Express } from 'express';
import type { Router } from 'express';

import type { DatabaseConnection } from './database/database.js';
import { createErrorHandler } from './middleware/error-handler.js';
import { notFoundHandler } from './middleware/not-found.js';
import { createHealthRouter } from './routes/health.js';

type AppOptions = {
  academicRouter?: Router;
  authRouter?: Router;
  corsOrigins?: string[];
  database: Pick<DatabaseConnection, 'checkConnection'>;
  logger?: Pick<Console, 'error'>;
  meRouter?: Router;
  /** Behind a hosting proxy: read the client address from it, so login limits are per person. */
  trustProxy?: boolean;
  /** Built web client served from the same origin, so the session cookie stays first party. */
  webDirectory?: string;
};

export function createApp({
  academicRouter,
  authRouter,
  corsOrigins,
  database,
  logger,
  meRouter,
  trustProxy,
  webDirectory
}: AppOptions): Express {
  const app = express();

  app.disable('x-powered-by');
  if (trustProxy) {
    app.set('trust proxy', 1);
  }
  app.use(
    cors({
      credentials: true,
      origin: corsOrigins
    })
  );
  app.use(express.json());
  app.use(cookieParser());

  app.use('/health', createHealthRouter(database));
  if (authRouter) {
    app.use('/auth', authRouter);
  }
  if (academicRouter) {
    app.use('/academic', academicRouter);
  }
  if (meRouter) {
    app.use('/me', meRouter);
  }
  // The client has a single route ("/"), so plain static files are enough: no history fallback.
  if (webDirectory) {
    app.use(express.static(webDirectory));
  }
  app.use(notFoundHandler);
  app.use(createErrorHandler(logger));

  return app;
}
